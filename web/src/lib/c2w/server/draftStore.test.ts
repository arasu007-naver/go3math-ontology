import { test } from "node:test";
import assert from "node:assert/strict";
import type pg from "pg";
import { draftStore } from "./draftStore.ts";
import type { Draft } from "../editDraft.ts";

// 초안 표만 흉내 낸다: rev(updated_at 글자) 가 맞을 때만 고친다
function fakeDb() {
  const rows = new Map<number, { d: Draft; rev: string }>();
  let n = 0;
  const query = async (sql: string, p: unknown[] = []) => {
    if (/^SELECT/.test(sql)) {
      const r = rows.get(p[0] as number);
      return { rows: r ? [{ base_version: r.d.baseVersion, title: r.d.title, width: r.d.width, panels: r.d.panels, rev: r.rev }] : [], rowCount: r ? 1 : 0 };
    }
    if (/^INSERT/.test(sql)) {
      if (rows.has(p[0] as number)) return { rows: [], rowCount: 0 };
      rows.set(p[0] as number, { d: { conceptId: p[0] as number, baseVersion: p[1] as number, title: p[2] as string | null, width: p[3] as number, panels: JSON.parse(p[4] as string) }, rev: `r${++n}` });
      return { rows: [], rowCount: 1 };
    }
    if (/^UPDATE/.test(sql)) {
      const r = rows.get(p[0] as number);
      if (!r || r.rev !== p[6]) return { rows: [], rowCount: 0 };
      rows.set(p[0] as number, { d: { conceptId: p[0] as number, baseVersion: p[1] as number, title: p[2] as string | null, width: p[3] as number, panels: JSON.parse(p[4] as string) }, rev: `r${++n}` });
      return { rows: [], rowCount: 1 };
    }
    if (/^DELETE/.test(sql)) {
      const r = rows.get(p[0] as number);
      if (!r || (p.length > 1 && r.rev !== p[1])) return { rows: [], rowCount: 0 };
      rows.delete(p[0] as number);
      return { rows: [], rowCount: 1 };
    }
    throw new Error(sql);
  };
  return { query } as unknown as pg.Pool;
}
const draft = (title: string | null): Draft => ({ conceptId: 7, baseVersion: 5, title, width: 800, panels: [] });

test("draftStore: 만들기는 이미 있으면 덮지 않고, 고치기는 읽은 판(rev)이 그대로일 때만", async () => {
  const s = draftStore(fakeDb());
  await s.create(draft("처음"), "a");
  await s.create(draft("두 번째 열기"), "a");
  const a = (await s.load(7))!;
  assert.equal(a.draft.title, "처음");
  await s.update({ ...a.draft, title: "고침" }, a.rev, "a");
  // 같은 판을 읽은 두 번째 요청은 409
  await assert.rejects(s.update({ ...a.draft, title: "늦은 요청" }, a.rev, "a"), (e: Error & { status?: number }) => e.status === 409);
  assert.equal((await s.load(7))!.draft.title, "고침");
});

test("draftStore: 게시·버리기로 지운 뒤 늦게 끝난 편집은 초안을 다시 만들지 않는다", async () => {
  const s = draftStore(fakeDb());
  await s.create(draft(null), "a");
  const a = (await s.load(7))!;
  await s.remove(7);
  await assert.rejects(s.update({ ...a.draft, title: "늦은 편집" }, a.rev, "a"), (e: Error & { status?: number }) => e.status === 409);
  assert.equal(await s.load(7), null);
});

test("draftStore.remove(rev): 게시가 읽은 뒤 고쳐진 초안은 지우지 않는다(그사이 편집을 말없이 잃지 않게)", async () => {
  const s = draftStore(fakeDb());
  await s.create(draft(null), "a");
  const a = (await s.load(7))!;
  await s.update({ ...a.draft, title: "게시 중 편집" }, a.rev, "a");
  assert.equal(await s.remove(7, a.rev), false);
  assert.equal((await s.load(7))!.draft.title, "게시 중 편집");
  assert.equal(await s.remove(7, (await s.load(7))!.rev), true);
  assert.equal(await s.load(7), null);
});
