import { GetObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { kgPool } from "@/lib/p2c/server/db";
import { ensureC2wColumns } from "@/lib/c2w/server/ensureColumns";
import { s3Storage } from "@/lib/c2w/server/s3";
import { KG, KG_C2W } from "@/lib/c2w/schema-names";
import type { Manifest, ObjectStorage } from "@/lib/c2w/runner";
import { imageMode, mockStorage, webStorage } from "@/lib/server/c2wImageService";
import { pgMdCartoonRepo } from "@/lib/server/mdCartoonRepo";
import { parseManifest } from "@/lib/md2cartoon/publish";
import { defaultCaption, PlanError, planSlides, validateCaption, type PlanCode, type Slide } from "@/lib/instagram/carousel";
import { composeSlide, readPanelSize, slideHeightFor } from "@/lib/instagram/image";
import { pickAccount, resolveInstagramAuth, type IgLogin } from "@/lib/instagram/credentials";
import { createGraphClient, InstagramError, mockGraphClient, type GraphClient } from "@/lib/instagram/graph";

type Env = Record<string, string | undefined>;
export type IgSource = "c2w" | "md2cartoon";
export type IgStatus = "publishing" | "published" | "failed";

// 라우트가 그대로 응답하는 오류(상태·본문)
export class IgHttpError extends Error {
  status: number;
  body: Record<string, unknown>;
  constructor(status: number, error: string, extra: Record<string, unknown> = {}) {
    super(error);
    this.status = status;
    this.body = { error, ...extra };
  }
}

const DDL = `
CREATE TABLE IF NOT EXISTS kg.instagram_posts (
  id           BIGSERIAL PRIMARY KEY,
  source       TEXT NOT NULL CHECK (source IN ('c2w','md2cartoon')),
  item_id      BIGINT NOT NULL,
  version      INT NOT NULL,
  manifest_key TEXT NOT NULL,
  status       TEXT NOT NULL CHECK (status IN ('publishing','published','failed')),
  caption      TEXT NOT NULL,
  slide_count  INT NOT NULL,
  container_id TEXT,
  media_id     TEXT,
  permalink    TEXT,
  error        TEXT,
  error_step   TEXT,
  created_by   TEXT,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  finished_at  TIMESTAMPTZ
);
CREATE UNIQUE INDEX IF NOT EXISTS instagram_posts_active ON kg.instagram_posts (source, item_id, manifest_key) WHERE status IN ('publishing','published');
`;
let ready: Promise<void> | null = null;
const ensure = () => (ready ??= Promise.resolve(kgPool("dev").query(DDL)).then(() => undefined).catch((e) => { ready = null; throw e; }));
const db = async () => {
  await ensure();
  return kgPool("dev");
};

export const igMock = (env: Env = process.env) => env.INSTAGRAM_MOCK === "1";
const STALE_MS = 15 * 60 * 1000;

type Source = { title: string; version: number; manifestKey: string; panels: Manifest["panels"]; storage: ObjectStorage };

// 현재 게시본 읽기. 활성 게시본이 없으면 404.
export async function loadSource(source: IgSource, itemId: number, env: Env = process.env): Promise<Source> {
  if (source === "c2w") {
    const pool = kgPool("dev");
    await ensureC2wColumns(pool);
    const r = await pool.query(
      `SELECT w.version, w.manifest_key, w.title AS webtoon_title, c.title FROM ${KG_C2W.webtoons} w JOIN ${KG.concepts} c ON c.id = w.concept_id WHERE w.concept_id = $1 AND w.is_active`,
      [itemId],
    );
    const row = r.rows[0];
    if (!row) throw new IgHttpError(404, "게시된 웹툰이 없습니다.");
    const key = String(row.manifest_key);
    const mem = mockStorage();
    const fromMem = await mem.get!(key);
    const write: ObjectStorage = igMock(env) || imageMode(env) === "mock" ? mem : s3Storage(env);
    const bytes = fromMem ?? (await s3Storage(env).get!(key));
    if (!bytes) throw new Error(`매니페스트를 읽지 못했습니다: ${key}`);
    const title = row.webtoon_title?.trim() || String(row.title ?? "").replace(/<[^>]*>/g, "").trim();
    return { title, version: Number(row.version), manifestKey: key, panels: parseManifest(bytes).panels, storage: readStore(mem, s3Storage(env), write) };
  }
  const d = await pgMdCartoonRepo().detail(itemId);
  if (!d) throw new IgHttpError(404, "게시된 카툰이 없습니다.");
  const storage = webStorage(env);
  const bytes = await storage.get!(d.active.manifestKey);
  if (!bytes) throw new Error(`매니페스트를 읽지 못했습니다: ${d.active.manifestKey}`);
  return { title: d.title, version: d.active.version, manifestKey: d.active.manifestKey, panels: parseManifest(bytes).panels, storage };
}

// c2w 읽기: 메모리 다음 s3. 쓰기는 upload 가 고른 저장소(storage)로 한다.
function readStore(mem: ObjectStorage, s3: ObjectStorage, write: ObjectStorage): ObjectStorage {
  return {
    put: (k, b, t) => write.put(k, b, t),
    get: async (k) => (await mem.get!(k)) ?? (await s3.get!(k)),
  };
}

type PostRow = Record<string, unknown>;
export type PostView = { id: number; version: number; status: IgStatus; permalink: string | null; error: string | null; errorStep: string | null; slideCount: number; createdAt: string; finishedAt: string | null; currentVersion: boolean };
const iso = (v: unknown) => (v ? (v instanceof Date ? v.toISOString() : new Date(String(v)).toISOString()) : null);
const toView = (x: PostRow, currentKey: string): PostView => ({
  id: Number(x.id), version: Number(x.version), status: x.status as IgStatus, permalink: (x.permalink as string) ?? null, error: (x.error as string) ?? null, errorStep: (x.error_step as string) ?? null,
  slideCount: Number(x.slide_count), createdAt: iso(x.created_at)!, finishedAt: iso(x.finished_at), currentVersion: x.manifest_key === currentKey,
});

async function expireStale(source: IgSource, itemId: number) {
  await (await db()).query(
    `UPDATE kg.instagram_posts SET status = 'failed', error = $3, finished_at = now() WHERE source = $1 AND item_id = $2 AND status = 'publishing' AND created_at < now() - ($4 || ' milliseconds')::interval`,
    [source, itemId, "중단됨(시간 초과)", String(STALE_MS)],
  );
}

export async function instagramState(source: IgSource, itemId: number, login: IgLogin | null, env: Env = process.env) {
  const auth = resolveInstagramAuth(env, login);
  const src = await loadSource(source, itemId, env);
  await expireStale(source, itemId);
  let slideCount = 0, panelsPerSlide = 1, blocked: PlanCode | null = null, blockedMessage: string | null = null;
  try {
    const slides = planSlides(src.panels);
    slideCount = slides.length;
    panelsPerSlide = slides[0]?.panelIds.length ?? 1;
  } catch (e) {
    if (!(e instanceof PlanError)) throw e;
    blocked = e.code;
    blockedMessage = e.message;
  }
  const rows = (await (await db()).query(`SELECT * FROM kg.instagram_posts WHERE source = $1 AND item_id = $2 ORDER BY id DESC`, [source, itemId])).rows;
  const views = rows.map((x) => toView(x, src.manifestKey));
  return {
    configured: igMock(env) || auth.ok,
    notConfiguredReason: auth.ok ? null : auth.reason,
    accounts: auth.ok ? auth.accounts : [],
    mock: igMock(env),
    item: { title: src.title, version: src.version, panelCount: src.panels.length, slideCount, panelsPerSlide, blocked, blockedMessage },
    defaultCaption: defaultCaption(src.title, env.INSTAGRAM_CAPTION_SUFFIX),
    latest: views[0] ?? null,
    published: views.filter((v) => v.status === "published").map((v) => ({ version: v.version, permalink: v.permalink, finishedAt: v.finishedAt })),
  };
}

const locks = new Set<string>();

export async function startInstagramPost(
  a: { source: IgSource; itemId: number; caption: string; allowRepost: boolean; actor: string; login: IgLogin | null; accountId?: string },
  env: Env = process.env,
  deps: { graph?: GraphClient; background?: boolean } = {},
): Promise<PostView> {
  const { source, itemId } = a;
  let creds: Creds | null = null; // 모킹이면 없음
  if (!igMock(env)) {
    const auth = resolveInstagramAuth(env, a.login);
    if (!auth.ok) throw new IgHttpError(503, auth.reason, { code: "not_configured" });
    const account = pickAccount(auth.accounts, a.accountId);
    if (!account) throw new IgHttpError(400, "게시할 인스타그램 계정을 다시 선택하세요.", { code: "account_required" });
    creds = { baseUrl: auth.baseUrl, userId: account.id, token: auth.token };
  }
  const caption = a.caption.trim();
  const v = validateCaption(caption);
  if (!v.ok) throw new IgHttpError(400, v.error!);
  const src = await loadSource(source, itemId, env);
  let slides: Slide[];
  try {
    slides = planSlides(src.panels);
  } catch (e) {
    if (e instanceof PlanError) throw new IgHttpError(422, e.message, { code: e.code });
    throw e;
  }
  await expireStale(source, itemId);
  const pool = await db();
  const rows = (await pool.query(`SELECT * FROM kg.instagram_posts WHERE source = $1 AND item_id = $2 AND status IN ('publishing','published') ORDER BY id DESC`, [source, itemId])).rows;
  if (rows.some((r) => r.status === "publishing") || locks.has(`${source}:${itemId}`)) throw new IgHttpError(409, "이미 게시 중입니다.", { code: "in_progress" });
  const same = rows.find((r) => r.status === "published" && r.manifest_key === src.manifestKey);
  if (same) throw new IgHttpError(409, "이 버전은 이미 게시했습니다.", { code: "already_published", permalink: same.permalink ?? null });
  const prev = rows.find((r) => r.status === "published");
  if (prev && a.allowRepost !== true) throw new IgHttpError(409, `v${prev.version}이(가) 이미 게시되어 있습니다. 새 게시물로 올리려면 확인이 필요합니다.`, { code: "repost_needs_confirm", previous: { version: Number(prev.version), permalink: prev.permalink ?? null } });

  let row: PostRow;
  try {
    row = (await pool.query(
      `INSERT INTO kg.instagram_posts (source, item_id, version, manifest_key, status, caption, slide_count, created_by) VALUES ($1,$2,$3,$4,'publishing',$5,$6,$7) RETURNING *`,
      [source, itemId, src.version, src.manifestKey, caption, slides.length, a.actor],
    )).rows[0];
  } catch (e) {
    if ((e as { code?: string }).code === "23505") throw new IgHttpError(409, "이미 게시 중입니다.", { code: "in_progress" });
    throw e;
  }
  const lockKey = `${source}:${itemId}`;
  locks.add(lockKey);
  const job = runPost(Number(row.id), source, itemId, src, slides, caption, env, creds, deps.graph).finally(() => locks.delete(lockKey));
  if (deps.background === false) await job;
  else void job.catch(() => undefined);
  return toView(row, src.manifestKey);
}

function signedUrl(env: Env, key: string, ttl: number): Promise<string> {
  const client = new S3Client({
    endpoint: env.S3_ENDPOINT || "https://s3.qoolla.com",
    region: "us-east-1",
    forcePathStyle: (env.S3_FORCE_PATH_STYLE || "true").toLowerCase() === "true",
    credentials: { accessKeyId: env.S3_ACCESS_KEY_ID || "", secretAccessKey: env.S3_SECRET_ACCESS_KEY || "" },
  });
  return getSignedUrl(client, new GetObjectCommand({ Bucket: env.S3_BUCKET || "qoollastorage", Key: key.normalize("NFC") }), { expiresIn: ttl });
}

type Creds = { baseUrl: string; userId: string; token: string };

async function runPost(id: number, source: IgSource, itemId: number, src: Source, slides: Slide[], caption: string, env: Env, creds: Creds | null, injected?: GraphClient) {
  const pool = await db();
  try {
    const mock = !creds;
    const ttl = Number(env.INSTAGRAM_MEDIA_URL_TTL_SEC) || 3600;
    const out: { imageUrl: string; altText: string }[] = [];
    const all: Uint8Array[][] = [];
    for (const sl of slides) {
      const pngs: Uint8Array[] = [];
      for (const k of sl.keys) {
        const b = await src.storage.get!(k);
        if (!b) throw new Error(`패널 그림을 읽지 못했습니다: ${k}`);
        pngs.push(b);
      }
      all.push(pngs);
    }
    const slideH = slideHeightFor(await Promise.all(all.map((p) => Promise.all(p.map(readPanelSize)))));
    for (let i = 0; i < slides.length; i++) {
      const jpg = await composeSlide(all[i], slideH);
      const key = `instagram/${source}/${itemId}/v${src.version}/slide-${String(i + 1).padStart(2, "0")}.jpg`;
      await src.storage.put(key, jpg, "image/jpeg");
      out.push({ imageUrl: mock ? `mock://instagram/${key}` : await signedUrl(env, key, ttl), altText: slides[i].alt });
    }
    const graph = injected ?? (mock ? mockGraphClient() : createGraphClient({ ...creds, fetch: (u, i) => fetch(u, i) }));
    const r = await graph.publishCarousel({ slides: out, caption, isAiGenerated: true });
    await pool.query(`UPDATE kg.instagram_posts SET status = 'published', media_id = $2, permalink = $3, container_id = $4, finished_at = now() WHERE id = $1`, [id, r.mediaId, r.permalink, r.containerId]);
  } catch (e) {
    const errStep = e instanceof InstagramError ? e.step : "prepare";
    let msg = e instanceof Error ? e.message : String(e);
    if (creds) msg = msg.split(creds.token).join("***");
    await pool.query(`UPDATE kg.instagram_posts SET status = 'failed', error = $2, error_step = $3, finished_at = now() WHERE id = $1`, [id, msg.slice(0, 300), errStep]).catch(() => undefined);
  }
}
