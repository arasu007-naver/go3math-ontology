import { test } from "node:test";
import assert from "node:assert/strict";
import { callScriptWriter, mockScript, stripFence, validateScript } from "./md2cartoonScript.ts";
import { conceptPrompt, episodePrompt } from "./comicPrompts.ts";
import type { TextModel, TextRequest } from "./c2w/types.ts";

const fake = (json: unknown, error?: string) => {
  const calls: TextRequest[] = [];
  const m: TextModel = {
    provider: "gemini", model: "fake",
    async generate(req) {
      calls.push(req);
      return { json, raw: null, model: "fake", latencyMs: 1, error };
    },
  };
  return { m, calls };
};

test("concept 는 conceptPrompt, story 는 episodePrompt 로 writer 를 1회 호출", async () => {
  for (const [kind, p] of [["concept", conceptPrompt("a")], ["story", episodePrompt("a")]] as const) {
    const { m, calls } = fake({ script: "# 콘티" });
    const r = await callScriptWriter(m, { kind, fileName: "a.md", md: "본문 $x$" });
    assert.equal(calls.length, 1);
    assert.equal(calls[0].stage, "script");
    assert.equal(calls[0].promptVersion, "m2c-script-v1");
    assert.ok(calls[0].user.startsWith(p));
    assert.ok(calls[0].user.endsWith("\n\n[대상 소스: a.md]\n본문 $x$"));
    assert.equal(r.script, "# 콘티");
  }
});

test("코드펜스를 벗기고 모델 오류는 던진다", async () => {
  assert.equal(stripFence("```markdown\n# x\n```"), "# x");
  assert.equal(stripFence("# x"), "# x");
  const { m } = fake({ script: "```markdown\n# y\n```" });
  assert.equal((await callScriptWriter(m, { kind: "concept", fileName: "a.md", md: "m" })).script, "# y");
  await assert.rejects(callScriptWriter(fake(null, "not_configured").m, { kind: "concept", fileName: "a.md", md: "m" }), /not_configured/);
});

test("validate 와 모킹 콘티", () => {
  assert.equal(validateScript({ script: " " }) !== null, true);
  assert.equal(validateScript({ script: "a" }), null);
  assert.ok(mockScript("sample.md", "x".repeat(300)).startsWith("# sample-콘티"));
  assert.ok(mockScript("sample.md", "x".repeat(300)).length < 260);
});

test("title: user 프롬프트에 제목 지시, promptVersion v2", async () => {
  const seen: TextRequest[] = [];
  const m: TextModel = { provider: "gemini", async generate(r: TextRequest) { seen.push(r); return { json: { script: "# X" }, model: "m", usage: { inputTokens: 1, outputTokens: 1 } } as never; } } as never;
  await callScriptWriter(m, { kind: "concept", fileName: "a.md", md: "본문", title: "X" });
  assert.ok(seen[0].user.includes("[카툰 제목: X]"));
  assert.ok(seen[0].user.includes("# X"));
  assert.equal(seen[0].promptVersion, "m2c-script-v2");
  await callScriptWriter(m, { kind: "concept", fileName: "a.md", md: "본문" });
  assert.ok(!seen[1].user.includes("[카툰 제목"));
  assert.equal(seen[1].promptVersion, "m2c-script-v1");
});

test("mockScript 제목 줄", () => {
  assert.ok(mockScript("a.md", "본문", "X").startsWith("# X\n"));
  assert.ok(mockScript("a.md", "본문").startsWith("# a-콘티\n"));
});
