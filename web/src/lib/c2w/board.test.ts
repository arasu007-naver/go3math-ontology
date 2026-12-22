import { test } from "node:test";
import assert from "node:assert/strict";
import { beatSpec } from "./beats.ts";
import { buildManuscript } from "./manuscript.ts";
import { codeCheck, validateStoryboard } from "./validate.ts";
import { scriptRequest, storyboardSchema } from "./prompt.ts";
import { buildBundle } from "./bundle.ts";
import { mockOutline, mockStoryboard, rawConcept } from "./testkit.ts";
import type { Panel, Storyboard } from "./types.ts";

const cs = [{ title: "A", statement: "a" }, { title: "B", statement: "b" }, { title: "C", statement: "c" }];
const IMGS = `원고 <img src="https://ex.com/a.png" alt="그림A"> 그리고 ![그림B](https://ex.com/b.png)`;
const STEPS_IMG = `${buildManuscript("steps", cs)}\n${IMGS}`;
const details = (sb: Storyboard, spec = beatSpec(STEPS_IMG)) => codeCheck(sb, spec).filter((i) => i.severity === "error").map((i) => i.detail).join("\n");
const boards = (sb: Storyboard) => sb.episodes[0].panels.filter((p) => p.board);

test("모킹 스토리보드(순서 + 이미지 2개)는 판서 검사를 통과한다", () => {
  const spec = beatSpec(STEPS_IMG);
  const sb = mockStoryboard("t", 1, spec);
  assert.equal(validateStoryboard(sb), null);
  assert.equal(details(sb), "");
  const text = boards(sb).filter((p) => p.board!.kind === "text");
  assert.ok(text.some((p) => p.beat === "overview"));
  assert.deepEqual(boards(sb).filter((p) => p.board!.kind === "image").map((p) => p.board!.image), [1, 2]);
  assert.equal(mockOutline("t", spec).beats[0].kind, "situation");
});

test("이미지마다 이미지 판서 1개: 누락·중복·범위 밖은 error", () => {
  const spec = beatSpec(STEPS_IMG);
  const sb = mockStoryboard("t", 1, spec);
  const img2 = sb.episodes[0].panels.find((p) => p.board?.image === 2)!;
  img2.board!.image = 1;
  assert.match(details(sb), /이미지 2/);
  assert.match(details(sb), /이미지 1 판서 패널이 2개/);
  img2.board!.image = 3;
  assert.match(details(sb), /이미지 번호 3/);
});

test("판서 패널: 말풍선 금지, 글 판서 줄 필요, imagePrompt 글자 검사 생략, 줄 수식 LaTeX 검사", () => {
  const spec = beatSpec(STEPS_IMG);
  const sb = mockStoryboard("t", 1, spec);
  const t = boards(sb).find((p) => p.board!.kind === "text")!;
  t.imagePrompt = "칠판에 $x^2$"; // 판서 패널은 이미지 모델을 쓰지 않으므로 검사하지 않는다
  assert.doesNotMatch(details(sb), /imagePrompt/);
  t.board!.lines = [...t.board!.lines!, "식 $\\frac{1}{$"];
  assert.match(details(sb), /LaTeX/);
  t.board!.lines = [];
  assert.match(details(sb), /판서할 줄이 없/);
  t.board!.lines = ["1단계: A", "2단계: B", "3단계: C"];
  t.bubbles = [{ speaker: "teacher", text: "보자", kind: "speech" }];
  assert.match(details(sb), /판서 패널에는 말풍선/);
});

test("순서: overview 판서에 1..N단계가 모두 있어야 한다. 열거: overview 판서가 있어야 한다", () => {
  const spec = beatSpec(STEPS_IMG);
  const sb = mockStoryboard("t", 1, spec);
  const t = boards(sb).find((p) => p.board!.kind === "text" && p.beat === "overview")!;
  t.board!.lines = ["1단계: A", "3단계: C"];
  assert.match(details(sb), /판서에 2단계가 없/);
  t.board = undefined;
  assert.match(details(sb), /overview 에 칠판 판서 패널이 없/);
  const ls = beatSpec(buildManuscript("list", cs));
  const lsb = mockStoryboard("t", 1, ls);
  assert.equal(details(lsb, ls), "");
  for (const p of lsb.episodes[0].panels) delete (p as Panel).board;
  assert.match(details(lsb, ls), /overview 에 칠판 판서 패널이 없/);
});

test("default: 판서 패널은 선택, 이미지가 있으면 이미지 판서는 필요", () => {
  const plain = beatSpec("원고X");
  assert.equal(details(mockStoryboard("t", 1, plain), plain), "");
  const withImg = beatSpec(`원고X ${IMGS}`);
  const sb = mockStoryboard("t", 1, withImg);
  assert.equal(details(sb, withImg), "");
  assert.equal(boards(sb).length, 2);
});

test("지시문·스키마: 판서 규칙, 이미지 목록은 번호만(주소 없음), board 필드", () => {
  const b = buildBundle(rawConcept()).bundle;
  const o = mockOutline("t", beatSpec(STEPS_IMG));
  const r = scriptRequest(b, o, STEPS_IMG);
  assert.equal(r.promptVersion, "c2w-script-v4+ms+steps");
  assert.match(r.system, /board/);
  assert.match(r.system, /이미지 2개\(\[이미지 1: 그림A\], \[이미지 2: 그림B\]\)/);
  assert.ok(!r.user.includes("https://ex.com") && r.user.includes("[이미지 1: 그림A]"));
  const panel = (storyboardSchema(beatSpec(STEPS_IMG)) as { properties: { episodes: { items: { properties: { panels: { items: { properties: Record<string, unknown> } } } } } } }).properties.episodes.items.properties.panels.items.properties;
  assert.ok(panel.board);
  assert.match(scriptRequest(b, mockOutline("t"), undefined).system, /board/); // default 도 판서 규칙
});

test("리뷰: 판서 패널에 인물·수식 상자·내레이션이 있으면 error", () => {
  const spec = beatSpec(STEPS_IMG);
  const sb = mockStoryboard("t", 1, spec);
  const t = boards(sb).find((p) => p.board!.kind === "text")!;
  t.formulas = [{ latex: "x", x: 0.5, y: 0.5 }];
  t.narration = "설명";
  t.characters = [{ id: "teacher", expression: "smile" }];
  const d = details(sb);
  assert.match(d, /수식 상자/);
  assert.match(d, /내레이션/);
  assert.match(d, /인물/);
});

test("이미지 판서 패널의 내레이션은 허용하고 글 판서는 error, mock 은 narration=alt", () => {
  const spec = beatSpec(STEPS_IMG);
  const sb = mockStoryboard("t", 1, spec);
  const img = boards(sb).filter((p) => p.board!.kind === "image");
  assert.deepEqual(img.map((p) => [p.board!.caption, p.narration]), [[undefined, "그림A"], [undefined, "그림B"]]);
  assert.doesNotMatch(details(sb), /내레이션/);
  boards(sb).find((p) => p.board!.kind === "text")!.narration = "설명";
  assert.match(details(sb), /내레이션/);
});
