import { test } from "node:test";
import assert from "node:assert/strict";
import { fakeText } from "../c2w/testkit.ts";
import { memoryDirectMdCartoonRepo, writeCartoonScript, type DirectMdCartoonRepo, type ScriptDeps } from "./scriptWriter.ts";
import { buildComicPrompt } from "../comicPrompts.ts";

const PRICING = { claude: { input: 2, output: 10, cachedInput: 0.1, cacheWrite: 2.5, batchDiscount: 0.5 }, gemini: { input: 2, output: 10, cachedInput: 0.1, cacheWrite: 0, batchDiscount: 0.5 } };
const deps = (mode: ScriptDeps["mode"], w = fakeText("gemini", () => ({ json: { script: "```markdown\n# 콘티\n내용\n```" } }))) => ({ d: { mode, writer: () => w, pricing: () => PRICING } as ScriptDeps, w });
const input = { fileName: "a.md", md: "## 제목\n본문", range: { from: 3, to: 10 }, actor: "t@x" };

for (const kind of ["concept", "story"] as const) {
  test(`kind ${kind}: 해당 프롬프트로 writer 1회 호출`, async () => {
    const { d, w } = deps("models");
    const seen: string[] = [];
    const spy = fakeText("gemini", (r) => { seen.push(r.user); return { json: { script: "# 콘티" } }; });
    void w;
    const r = await writeCartoonScript({ ...d, writer: () => spy }, memoryDirectMdCartoonRepo(), { ...input, kind });
    assert.equal(r.status, 200);
    assert.equal(spy.count, 1);
    assert.ok(seen[0].includes(buildComicPrompt(kind, "a.md")));
    assert.ok(seen[0].includes("본문"));
  });
}

test("models 성공: 행 기록·펜스 제거·recordId", async () => {
  const { d } = deps("models");
  const repo = memoryDirectMdCartoonRepo();
  const r = await writeCartoonScript(d, repo, { ...input, kind: "concept" });
  assert.equal(r.status, 200);
  const b = r.body as { script: string; recordId: number | null; mode: string };
  assert.equal(b.script, "# 콘티\n내용");
  assert.equal(repo.rows.length, 1);
  const row = repo.rows[0];
  assert.equal(b.recordId, row.id);
  assert.deepEqual([row.fileName, row.rangeTitle, row.lineFrom, row.lineTo, row.kind, row.sourceMd, row.status, row.script], ["a.md", "제목", 3, 10, "concept", input.md, "written", b.script]);
});

test("mock: writer 미호출", async () => {
  const { d, w } = deps("mock");
  const r = await writeCartoonScript(d, memoryDirectMdCartoonRepo(), { ...input, kind: "concept" });
  assert.equal(r.status, 200);
  assert.equal(w.count, 0);
  const b = r.body as { mode: string; script: string };
  assert.equal(b.mode, "mock");
  assert.ok(b.script.length > 0);
});

test("dry_run: 409, 기록 없음", async () => {
  const { d, w } = deps("dry_run");
  const repo = memoryDirectMdCartoonRepo();
  const r = await writeCartoonScript(d, repo, { ...input, kind: "concept" });
  assert.equal(r.status, 409);
  assert.equal(repo.rows.length, 0);
  assert.equal(w.count, 0);
});

test("모델 오류: 502, 행 failed", async () => {
  const w = fakeText("gemini", () => ({ error: "http_500" }));
  const repo = memoryDirectMdCartoonRepo();
  const r = await writeCartoonScript({ mode: "models", writer: () => w, pricing: () => PRICING }, repo, { ...input, kind: "concept" });
  assert.equal(r.status, 502);
  assert.equal(repo.rows[0].status, "failed");
  assert.ok(repo.rows[0].error);
});

test("repo.insert 예외여도 200, recordId null", async () => {
  const { d } = deps("models");
  const bad: DirectMdCartoonRepo = { insert: async () => { throw new Error("db down"); }, complete: async () => { throw new Error("x"); }, fail: async () => {} };
  const orig = console.error;
  console.error = () => {};
  try {
    const r = await writeCartoonScript(d, bad, { ...input, kind: "concept" });
    assert.equal(r.status, 200);
    assert.equal((r.body as { recordId: number | null }).recordId, null);
  } finally {
    console.error = orig;
  }
});

test("title: rangeTitle 기록·mock 첫 줄", async () => {
  const { d } = deps("mock");
  const repo = memoryDirectMdCartoonRepo();
  const r = await writeCartoonScript(d, repo, { ...input, kind: "concept", rangeTitle: "auto", title: "X" });
  assert.equal(repo.rows[0].rangeTitle, "X");
  assert.equal((r.body as { script: string }).script.split("\n")[0], "# X");
});
