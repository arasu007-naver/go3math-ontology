import { sha256 } from "../e2c/hash.ts";
import type { Pricing } from "../e2c/config.ts";
import { callCost } from "../p2c/cost.ts";
import {
  BIBLE_PROMPT_VERSION, bibleContentHash, sheetHash, sheetSpecs, styleText, validateBible, type Bible, type SheetImage, type SheetSpec,
} from "./bible.ts";
import { GateError, imagePricingKey, MAX_TEXT_REGEN, type CallRecord, type ObjectStorage, type RunCtx } from "./runner.ts";
import type { Rasterizer } from "./raster.ts";
import type { ImageModel, TextDetector } from "./types.ts";
import { checkText, describeText } from "./textCheck.ts";

// §8 단계 5: 캐릭터 참조 시트 생성(`npm run c2w -- bible`) → 사람 승인(검토 화면) → 렌더 참조로 사용.
// 승인된 버전은 고치지 않는다. 바이블을 바꾸면 새 버전이 생기고, 같은 시트는 해시로 재사용한다.

export type SheetRef = {
  assetId: number; key: string; kind: "character_sheet" | "style_ref"; characterId: string | null; view: string;
  storageKey: string; sha256: string; sheetHash: string; width: number | null; height: number | null; bytes: number;
};
export type BibleRow = { version: number; bible: Bible; contentHash: string; sheets: SheetRef[]; approvedBy: string | null; approvedAt: string | null };

export interface BibleStore {
  latest(): Promise<BibleRow | null>;
  approved(): Promise<BibleRow | null>; // 승인된 것 중 가장 높은 버전
  get(version: number): Promise<BibleRow | null>;
  list(): Promise<BibleRow[]>;
  insert(bible: Bible): Promise<BibleRow>;
  setSheets(version: number, assetIds: number[]): Promise<void>;
  approve(version: number, actor: string): Promise<void>;
  findSheet(hash: string): Promise<SheetRef | null>;
  saveSheet(s: Omit<SheetRef, "assetId">): Promise<SheetRef>;
  saveCall(c: CallRecord): Promise<void>;
}

export type BibleCtx = {
  jobRunId: string | null;
  env: "dev" | "prod";
  store: BibleStore;
  image: ImageModel | null;
  storage: ObjectStorage | null;
  rasterizer?: Rasterizer | null;
  detectText?: TextDetector | null; // 시트에도 글자가 없어야 한다(명찰·노트 등)
  pricing: Record<string, Pricing>;
};

export type BibleOutcome = {
  version: number | null;
  generated: string[];
  reused: string[];
  provided: string[]; // 사람이 준 그림(referenceImage)을 그대로 시트로 넣은 키

  failed: { key: string; error: string }[];
  needsReview: { key: string; error: string }[]; // 글자 검출기가 판정하지 못한 시트(승인 때 사람이 확인)
  apiCalls: number;
  costUsd: number;
  refused?: string;
};

export const bibleBase = (env: string, version: number) => `${(process.env.C2W_S3_PREFIX || "webtoon/").replace(/\/?$/, "/")}${env}/bible/v${version}/`.normalize("NFC");
const soften = (p: string) => `${p}\n(부드럽고 안전한 학습 만화 캐릭터 시트)`;

// opts.provided: referenceImage 경로 → PNG 바이트(호출하는 쪽이 파일을 읽어 넘긴다. loadProvidedImages)
export async function runBible(ctx: BibleCtx, bible: Bible, opts: { regen?: string[]; provided?: Record<string, Uint8Array> } = {}): Promise<BibleOutcome> {
  const out: BibleOutcome = { version: null, generated: [], reused: [], provided: [], failed: [], needsReview: [], apiCalls: 0, costUsd: 0 };
  const errors = validateBible(bible);
  if (errors.length) return { ...out, refused: `바이블 형식 오류: ${errors.join(" / ")}` };
  if (!ctx.image) return { ...out, refused: "이미지 어댑터가 없습니다(--call-models 필요)." };
  if (!ctx.storage?.get) return { ...out, refused: "시트를 다시 읽을 수 있는 저장소가 필요합니다." };
  const specs = sheetSpecs(bible);
  const regen = new Set(opts.regen ?? []);
  const unknown = [...regen].filter((k) => !specs.some((s) => s.key === k));
  if (unknown.length) return { ...out, refused: `없는 시트 키: ${unknown.join(", ")} (예: ${specs[0].key})` };

  // 같은 내용의 미승인 최신 버전이 있으면 이어서 채운다(중단 후 재실행). 승인된 버전은 건드리지 않는다.
  const hash = bibleContentHash(bible);
  const latest = await ctx.store.latest();
  let row: BibleRow;
  if (latest && latest.contentHash === hash && !latest.approvedBy) row = latest;
  else if (latest && latest.contentHash === hash && latest.approvedBy && !regen.size) return { ...out, version: latest.version, refused: `같은 내용의 v${latest.version} 이 이미 승인되어 있습니다(다시 그리려면 --regen).` };
  else row = await ctx.store.insert(bible);
  out.version = row.version;
  const base = bibleBase(ctx.env, row.version);

  const have = new Map(row.sheets.map((s) => [s.key, s]));
  const bytes = new Map<string, Uint8Array>();
  const sheets: SheetRef[] = [];
  const style = styleText(bible);
  for (const spec of specs) {
    const dep = spec.dependsOn ? sheets.find((s) => s.key === spec.dependsOn) : null;
    if (spec.dependsOn && !dep) {
      out.failed.push({ key: spec.key, error: `참조 시트 없음(${spec.dependsOn})` });
      continue;
    }
    const given = spec.provided ? opts.provided?.[spec.provided] : undefined;
    if (spec.provided && !given) {
      out.failed.push({ key: spec.key, error: `참조 이미지 없음(${spec.provided})` });
      continue;
    }
    const salt = regen.has(spec.key) ? `regen:v${row.version}` : "";
    const h = given ? sha256(JSON.stringify([spec.key, "provided", sha256(Buffer.from(given).toString("base64")), BIBLE_PROMPT_VERSION])) : sheetHash(spec, ctx.image.model, dep ? [dep.sha256] : [], salt);
    const cur = have.get(spec.key);
    const reuse = cur?.sheetHash === h ? cur : await ctx.store.findSheet(h);
    if (reuse) {
      const b = await ctx.storage.get(reuse.storageKey);
      if (b) {
        bytes.set(spec.key, b);
        sheets.push(reuse.key === spec.key ? reuse : await ctx.store.saveSheet({ ...reuse, key: spec.key }));
        out.reused.push(spec.key);
        await ctx.store.setSheets(row.version, sheets.map((s) => s.assetId)); // 검토 화면이 진행 중에도 보이게 한 장씩 연결
        continue;
      }
    }
    const refs = dep ? [{ mimeType: "image/png", data: bytes.get(dep.key)! }] : [];
    const png = given ?? (await generate(ctx, spec, style, refs, h, out));
    if (!png) continue;
    const key = `${base}${spec.key.replace(":", "/")}.png`;
    await ctx.storage.put(key, png, "image/png");
    const dim = ctx.rasterizer ? await ctx.rasterizer.probe(png).catch(() => null) : null;
    const saved = await ctx.store.saveSheet({
      key: spec.key, kind: spec.kind, characterId: spec.characterId, view: spec.view, storageKey: key, sha256: sha256(Buffer.from(png).toString("base64")),
      sheetHash: h, width: dim?.width ?? null, height: dim?.height ?? null, bytes: png.length,
    });
    bytes.set(spec.key, png);
    sheets.push(saved);
    (given ? out.provided : out.generated).push(spec.key);
    await ctx.store.setSheets(row.version, sheets.map((s) => s.assetId));
  }
  await ctx.store.setSheets(row.version, sheets.map((s) => s.assetId));
  return out;
}

async function generate(ctx: BibleCtx, spec: SheetSpec, style: string, refs: { mimeType: string; data: Uint8Array }[], h: string, out: BibleOutcome): Promise<Uint8Array | null> {
  const image = ctx.image!;
  let prompt = spec.prompt;
  let softened = false;
  let textHits = 0;
  let lastError = "no_image";
  for (let attempt = 1; attempt <= 2 + MAX_TEXT_REGEN; attempt++) {
    const o = await image.generate({ panelId: `bible:${spec.key}`, prompt, aspect: spec.aspect, referenceHashes: [], references: refs });
    const cost = o.usage && image.provider !== "mock" ? callCost(imagePricingKey(image.provider, ctx.pricing), o.usage, ctx.pricing) : 0;
    out.apiCalls++;
    out.costUsd += cost;
    await ctx.store.saveCall({
      jobRunId: ctx.jobRunId, conceptId: null, panelId: `bible:${spec.key}`, stage: "image", provider: image.provider, model: o.model, promptVersion: BIBLE_PROMPT_VERSION,
      requestSummary: { promptChars: prompt.length, aspect: spec.aspect, references: refs.length, styleChars: style.length }, output: o.png ? { bytes: o.png.length } : null, rawResponse: null,
      inputTokens: o.usage?.inputTokens ?? null, outputTokens: o.usage?.outputTokens ?? null, imageCount: o.png ? 1 : 0, costUsd: cost, latencyMs: o.latencyMs, attempt,
      error: o.error ?? null, inputHash: sha256(`${h}:${attempt}:${ctx.jobRunId ?? ""}`),
    });
    if (o.error === "safety_block" && !softened) {
      softened = true;
      prompt = soften(prompt);
      continue;
    }
    if (!o.png) {
      lastError = o.error ?? "no_image";
      break;
    }
    const tc = await checkText(ctx, { conceptId: null, panelId: `bible:${spec.key}` }, o.png, attempt);
    if (tc && !tc.cached) {
      out.apiCalls++;
      out.costUsd += tc.costUsd;
    }
    if (tc?.detection.error) out.needsReview.push({ key: spec.key, error: tc.detection.error });
    else if (tc?.detection.hasText) {
      textHits++;
      lastError = describeText(tc.detection);
      if (textHits > MAX_TEXT_REGEN) break; // 최초 1 + 재생성 2 → 실패로 남기고 사람이 --regen
      continue;
    }
    return o.png;
  }
  out.failed.push({ key: spec.key, error: lastError });
  return null;
}

// 사람 게이트: 모든 시트가 있어야 승인한다. 승인은 검토 화면에서만(CLI 에 --approve 없음).
export async function approveBible(store: BibleStore, version: number, actor: string): Promise<BibleRow> {
  const row = await store.get(version);
  if (!row) throw new GateError(`바이블 v${version} 이 없습니다.`, 404);
  if (row.approvedBy) throw new GateError(`v${version} 은 이미 승인되었습니다.`);
  const missing = sheetSpecs(row.bible).map((s) => s.key).filter((k) => !row.sheets.some((s) => s.key === k));
  if (missing.length) throw new GateError(`시트가 모두 있어야 승인합니다. 없음: ${missing.join(", ")}`);
  await store.approve(version, actor);
  return (await store.get(version))!;
}

// 렌더용: 승인된 최신 바이블 + 시트 바이트. 해시는 내용 + 시트 sha256 (바뀌면 panel_hash 가 달라져 다시 그린다)
export async function loadBibleForRender(store: BibleStore, storage: ObjectStorage): Promise<NonNullable<RunCtx["bible"]> | null> {
  const row = await store.approved();
  if (!row || !storage.get) return null;
  const sheets: SheetImage[] = [];
  for (const s of row.sheets) {
    const data = await storage.get(s.storageKey);
    if (!data) throw new Error(`승인된 바이블 v${row.version} 의 시트를 읽지 못했습니다: ${s.storageKey}`);
    sheets.push({ key: s.key, characterId: s.characterId, view: s.view, mimeType: "image/png", data, sha256: s.sha256 });
  }
  return {
    version: row.version,
    hash: sha256(row.contentHash + row.sheets.map((s) => s.sha256).sort().join("")),
    style: styleText(row.bible),
    bible: row.bible,
    sheets,
  };
}

// 테스트·--write 없는 실행용
// 웹 바이블 생성 계획(순수). 막는 사유는 순서대로 판단한다.
export type BiblePlan = { allowed: boolean; reason: string | null; mode: "models" | "mock" | "off"; sheets: number; estimateUsd: number; imageProvider: string | null; resumeVersion: number | null; running: boolean };
export function bibleGeneratePlan(i: { mode: "models" | "mock" | "off"; running: boolean; latest: Pick<BibleRow, "version" | "contentHash" | "approvedBy"> | null; contentHash: string; sheets: number; perImage: number; imageProvider?: string | null }): BiblePlan {
  const same = i.latest && i.latest.contentHash === i.contentHash ? i.latest : null;
  const plan: BiblePlan = {
    allowed: false, reason: null, mode: i.mode, sheets: i.sheets, estimateUsd: Number((i.sheets * i.perImage).toFixed(4)),
    imageProvider: i.imageProvider ?? null, resumeVersion: same && !same.approvedBy ? same.version : null, running: i.running,
  };
  if (i.running) return { ...plan, reason: "바이블 시트를 생성 중입니다." };
  if (i.mode === "off") return { ...plan, reason: "웹 이미지 생성이 꺼져 있습니다(.env 에 C2W_WEB_RENDER=1)." };
  if (i.mode === "mock") return { ...plan, reason: "모킹 모드에서는 바이블 시트를 만들지 않습니다(모킹 렌더는 바이블 없이 진행)." };
  if (same?.approvedBy) return { ...plan, reason: `같은 내용의 v${same.version} 이 이미 승인되어 있습니다.` };
  return { ...plan, allowed: true };
}

export function memoryBibleStore():BibleStore & { rows: BibleRow[]; assets: SheetRef[]; calls: CallRecord[] } {
  const rows: BibleRow[] = [];
  const assets: SheetRef[] = [];
  const calls: CallRecord[] = [];
  const clone = <T>(x: T) => structuredClone(x);
  const withSheets = (r: BibleRow) => clone(r);
  return {
    rows, assets, calls,
    async latest() {
      const r = [...rows].sort((a, b) => b.version - a.version)[0];
      return r ? withSheets(r) : null;
    },
    async approved() {
      const r = rows.filter((x) => x.approvedBy).sort((a, b) => b.version - a.version)[0];
      return r ? withSheets(r) : null;
    },
    async get(v) {
      const r = rows.find((x) => x.version === v);
      return r ? withSheets(r) : null;
    },
    async list() {
      return clone([...rows].sort((a, b) => b.version - a.version));
    },
    async insert(bible) {
      const row: BibleRow = { version: Math.max(0, ...rows.map((r) => r.version)) + 1, bible: clone(bible), contentHash: bibleContentHash(bible), sheets: [], approvedBy: null, approvedAt: null };
      rows.push(row);
      return clone(row);
    },
    async setSheets(v, ids) {
      rows.find((x) => x.version === v)!.sheets = ids.map((id) => clone(assets.find((a) => a.assetId === id)!));
    },
    async approve(v, actor) {
      const r = rows.find((x) => x.version === v)!;
      r.approvedBy = actor;
      r.approvedAt = new Date().toISOString();
    },
    async findSheet(h) {
      const a = [...assets].reverse().find((x) => x.sheetHash === h);
      return a ? clone(a) : null;
    },
    async saveSheet(s) {
      const row = { ...clone(s), assetId: assets.length + 1 };
      assets.push(row);
      return clone(row);
    },
    async saveCall(c) {
      calls.push(clone(c));
    },
  };
}
