import { kgPool } from "@/lib/p2c/server/db";
import { DEFAULT_BIBLE, sheetSpecs } from "@/lib/c2w/bible";
import { approveBible } from "@/lib/c2w/bibleRunner";
import { C2W } from "@/lib/c2w/schema-names";
import { pgBibleStore } from "@/lib/c2w/server/bibleStore";
import { s3Storage } from "@/lib/c2w/server/s3";
import { imageMode, mockStorage } from "@/lib/server/c2wImageService";

// /concept2webtoon/bible 캐릭터 바이블 검토(dev DB). 시트 생성은 CLI(npm run c2w -- bible)만 하고, 웹은 보고 승인만 한다.
const db = () => kgPool("dev");

export async function listBibles() {
  const rows = await pgBibleStore(db()).list();
  return {
    expectedKeys: sheetSpecs(DEFAULT_BIBLE).map((s) => s.key),
    versions: rows.map((r) => ({
      version: r.version, approvedBy: r.approvedBy, approvedAt: r.approvedAt, bible: r.bible,
      expected: sheetSpecs(r.bible).map((s) => ({ key: s.key, kind: s.kind, aspect: s.aspect })),
      sheets: r.sheets.map((s) => ({ assetId: s.assetId, key: s.key, kind: s.kind, characterId: s.characterId, view: s.view, width: s.width, height: s.height, bytes: s.bytes })),
    })),
  };
}

export async function approveBibleVersion(version: number, actor: string) {
  const r = await approveBible(pgBibleStore(db()), version, actor);
  return { version: r.version, approvedBy: r.approvedBy, approvedAt: r.approvedAt };
}

// c2w 이미지 자산 읽기(검토 화면 미리보기). c2w.asset 에 등록된 키만 읽는다.
export async function assetImage(id: number): Promise<{ body: Uint8Array; contentType: string } | null> {
  const r = await db().query(`SELECT storage_key FROM ${C2W.asset} WHERE id = $1 AND kind <> 'manifest'`, [id]);
  const key: string | undefined = r.rows[0]?.storage_key;
  if (!key) return null;
  const body = (await mockStorage().get!(key)) ?? (imageMode() === "mock" ? null : await s3Storage().get!(key)); // 모킹 그림은 서버 메모리
  if (!body) return null;
  return { body, contentType: key.endsWith(".webp") ? "image/webp" : "image/png" };
}
