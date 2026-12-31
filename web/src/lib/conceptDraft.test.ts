import assert from "node:assert/strict";
import { test } from "node:test";
import { conceptDraftFromMd } from "./conceptDraft.ts";

test("첫 줄 제목을 떼어 내고 나머지를 본문으로 쓴다", () => {
  assert.deepEqual(conceptDraftFromMd("\r\n# **유클리드** 호제법 ##\r\n\r\n본문 $a$\r\n\r\n## 증명\r\n끝\r\n"), {
    title: "유클리드 호제법",
    statement: "본문 $a$\n\n## 증명\n끝",
  });
});

test("제목이 없거나 비어 있으면 제목을 비워 둔다", () => {
  assert.deepEqual(conceptDraftFromMd("본문\n# 뒤 제목"), { title: "", statement: "본문\n# 뒤 제목" });
  assert.deepEqual(conceptDraftFromMd("  "), { title: "", statement: "" });
  assert.deepEqual(conceptDraftFromMd("# 제목만"), { title: "제목만", statement: "" });
});
