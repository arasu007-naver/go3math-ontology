import assert from "node:assert/strict";
import { test } from "node:test";
import { z } from "zod";
import { BoardTextsSchema } from "./boardText.ts";
import { EDITOR_FONT_VALUES } from "./editorFonts.ts";

// /draft/board 라우트의 Body 와 같은 모양
const Body = z.object({ id: z.string().regex(/^[A-Za-z0-9_-]{1,40}$/), items: BoardTextsSchema.optional() });
const item = { text: "가", x: 1, y: 1, fontSize: 40, color: "#ffffff" };

test("/draft/board 요청: 목록에 없는 fontFamily 는 거부(400)", () => {
  assert.ok(Body.safeParse({ id: "p1", items: [{ ...item, fontFamily: "HakgyoansimChilpanjiugaeTTF-B" }] }).success);
  assert.ok(!Body.safeParse({ id: "p1", items: [{ ...item, fontFamily: "Comic Sans" }] }).success);
});

// edit-body.ts 의 Bubble 필드 규칙(별칭 import 를 못 쓰는 node 테스트라 같은 규칙으로 검증)
test("Bubble 글 스타일 규칙: fontSize 8~80, color #rrggbb, 글꼴 목록", () => {
  const S = z.object({ fontSize: z.number().min(8).max(80).optional(), color: z.string().regex(/^#[0-9a-fA-F]{6}$/).optional(), fontFamily: z.enum(EDITOR_FONT_VALUES).optional() });
  assert.ok(S.safeParse({ fontSize: 8, color: "#e53935", fontFamily: "Dokrip" }).success);
  assert.ok(!S.safeParse({ fontSize: 7 }).success);
  assert.ok(!S.safeParse({ fontSize: 81 }).success);
  assert.ok(!S.safeParse({ color: "#zzz000" }).success);
  assert.ok(!S.safeParse({ fontFamily: "Nope" }).success);
});
