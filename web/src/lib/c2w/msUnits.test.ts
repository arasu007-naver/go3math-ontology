import { test } from "node:test";
import assert from "node:assert/strict";
import { fillUnits, parseUnits, splitSentences, unitListText, validateUnitStoryboard, type UnitPanel, type UnitStoryboard } from "./msUnits.ts";

const MS = `[템플릿] 열거
[장소] 강의실
[등장인물] 선생님(teacher), 서연(seoyeon, 학생), 민준(minjun, 학생)
[대주체] 도형의 기본
[칠판 내용]
- 점, 선, 그리고 면
- 도형
- 교선

[진행]
선생님: (칠판에 항목을 모두 판서한다)
서연: '도형의 기본'은(는) 무엇인가요?
선생님: 점이 움직인 자리는 선이 된다. 따라서 선은 무수히 많은 점으로 이루어져 있다.
*선에는 직선과 곡선이 있다.
민준: '도형'은(는) 무엇인가요?
선생님: (칠판을 가리키며) 넓이는 $a.b$ 이다! 끝?
<img src="https://x/a.png" alt="그림"> ![B](https://x/b.png)
평면도형`;

test("문장 나누기: . ? ! 뒤 공백에서, $…$ 안은 자르지 않는다", () => {
  assert.deepEqual(splitSentences("가. 나? 다! 라"), ["가.", "나?", "다!", "라"]);
  assert.deepEqual(splitSentences("값은 $1. 2$ 이다. 끝"), ["값은 $1. 2$ 이다.", "끝"]);
  assert.deepEqual(splitSentences("  "), []);
});

test("원고 단위: 대사 문장·지문·내레이션·이미지를 차례대로", () => {
  const u = parseUnits(MS)!;
  assert.deepEqual(u.map((x) => [x.n, x.kind, x.speaker ?? null, x.text]), [
    [1, "direction", "teacher", "칠판에 항목을 모두 판서한다"],
    [2, "line", "seoyeon", "'도형의 기본'은(는) 무엇인가요?"],
    [3, "line", "teacher", "점이 움직인 자리는 선이 된다."],
    [4, "line", "teacher", "따라서 선은 무수히 많은 점으로 이루어져 있다."],
    [5, "note", null, "*선에는 직선과 곡선이 있다."],
    [6, "line", "minjun", "'도형'은(는) 무엇인가요?"],
    [7, "direction", "teacher", "칠판을 가리키며"],
    [8, "line", "teacher", "넓이는 $a.b$ 이다!"],
    [9, "line", "teacher", "끝?"],
    [10, "image", null, "그림"],
    [11, "image", null, "B"],
    [12, "note", null, "평면도형"],
  ]);
  assert.equal(u[9].image, 1);
  assert.equal(parseUnits("[템플릿] 열거\n[칠판 내용]\n- a"), null); // [진행] 없음
  assert.equal(parseUnits("[진행]\n그냥 줄"), null); // 대사 줄 없음
  assert.ok(unitListText(u).includes("U3 [teacher] 점이 움직인 자리는 선이 된다."));
  assert.ok(unitListText(u).includes("U1 (지문, teacher) 칠판에 항목을 모두 판서한다"));
});

const base = (id: string, beat: UnitPanel["beat"], over: Partial<UnitPanel> = {}): UnitPanel => ({
  id, beat, shot: "medium", scene: "s", characters: [], background: "b", imagePrompt: "", reservedAreas: [], altText: "a", aspect: "4:3", bubbles: [], narration: [], ...over,
});

test("채우기: 번호를 원고 글로, 판서는 원고 칠판 내용, 제목은 대제목", () => {
  const u = parseUnits(MS)!;
  const sb: UnitStoryboard = { title: "모델 제목", episodes: [{ no: 1, panels: [
    base("e1p01", "overview", { board: { kind: "text" } }),
    base("e1p02", "item", { index: 1, bubbles: [{ units: [2], kind: "speech" }, { units: [3, 4], kind: "speech" }], narration: [5] }),
    base("e1p03", "item", { index: 2, bubbles: [{ units: [6], kind: "speech" }, { units: [8, 9], kind: "shout" }] }),
    base("e1p04", "item", { index: 2, board: { kind: "image", unit: 10 } }),
    base("e1p05", "item", { index: 2, board: { kind: "image", unit: 11 } }),
    base("e1p06", "item", { index: 2, narration: [12] }),
  ] }] };
  assert.equal(validateUnitStoryboard(sb), null);
  const { storyboard: s, issues } = fillUnits(sb, u, MS, 7);
  assert.deepEqual(issues, []);
  const p = s.episodes[0].panels;
  assert.equal(s.title, "도형의 기본");
  assert.equal(s.conceptId, 7);
  assert.deepEqual(p[0].board, { kind: "text", lines: ["도형의 기본", "- 점, 선, 그리고 면", "- 도형", "- 교선"] });
  assert.deepEqual(p[1].bubbles, [
    { speaker: "seoyeon", text: "'도형의 기본'은(는) 무엇인가요?", kind: "speech" },
    { speaker: "teacher", text: "점이 움직인 자리는 선이 된다. 따라서 선은 무수히 많은 점으로 이루어져 있다.", kind: "speech" },
  ]);
  assert.equal(p[1].narration, "*선에는 직선과 곡선이 있다.");
  assert.deepEqual(p[1].formulas, []);
  assert.deepEqual(p[3].board, { kind: "image", image: 1 });
  assert.equal(p[3].narration, "그림");
  assert.deepEqual(p[4].board, { kind: "image", image: 2 });
  assert.equal(p[4].narration, "B");
  assert.equal(p[5].narration, "평면도형");
  assert.equal(p[2].narration, null);
});

test("채우기 검사: 빠짐·두 번·순서·화자 섞임·지문·종류 오류", () => {
  const u = parseUnits(MS)!;
  const sb: UnitStoryboard = { title: "t", episodes: [{ no: 1, panels: [
    base("e1p01", "overview", { bubbles: [{ units: [1], kind: "speech" }] }), // 지문을 말풍선에
    base("e1p02", "item", { index: 1, bubbles: [{ units: [2, 3], kind: "speech" }] }), // 화자 섞임
    base("e1p03", "item", { index: 1, bubbles: [{ units: [6], kind: "speech" }], narration: [4] }), // 대사를 내레이션에
    base("e1p04", "item", { index: 2, bubbles: [{ units: [5], kind: "speech" }, { units: [6], kind: "speech" }] }), // 순서 거꾸로·두 번·내레이션을 말풍선에
    base("e1p05", "item", { index: 2, board: { kind: "text" }, bubbles: [{ units: [99], kind: "speech" }] }), // 없는 번호·overview 밖 글 판서
  ] }] };
  const d = fillUnits(sb, u, MS, 1).issues.map((i) => i.detail).join("\n");
  for (const re of [/U1 은\(는\) 지문/, /화자가 섞/, /U4\(대사\) 은\(는\) 내레이션에/, /U5\(내레이션\) 은\(는\) 말풍선에/, /U6 을\(를\) 두 번/, /순서/, /U99/, /빠진 원고: U4, U5, U8, U9, U10, U11, U12/, /overview 밖/]) assert.match(d, re);
  assert.ok(fillUnits(sb, u, MS, 1).issues.every((i) => i.severity === "error" && i.type === "code_check"));
});

test("단위 스토리보드 스키마", () => {
  assert.equal(validateUnitStoryboard({ title: "t", episodes: [{ no: 1, panels: [base("e1p01", "overview")] }] }), null);
  assert.match(validateUnitStoryboard({ title: "t", episodes: [{ no: 1, panels: [{ ...base("e1p01", "overview"), bubbles: [{ text: "x", kind: "speech" }] }] }] })!, /bubbles/);
  assert.match(validateUnitStoryboard({ title: "t", episodes: [{ no: 1, panels: [{ ...base("e1p01", "overview"), narration: "x" }] }] })!, /narration/);
  assert.match(validateUnitStoryboard({ title: "t", episodes: [] })!, /storyboard/);
});

test("스크립트 단계(원고 [진행]): 글은 원고 문장 그대로, 검증 모델 지적은 경고, 코드 오류는 1회 수정", async () => {
  const { runScriptStage } = await import("./runner.ts");
  const { ctxOf, fakeText, memoryStore, rawConcept } = await import("./testkit.ts");
  const { mockUnitStoryboard } = await import("./adapters/mock.ts");
  const ms = MS.replace(/\n<img[^\n]*/, "");
  const units = parseUnits(ms)!;
  const reqs: { stage: string; promptVersion: string; user: string }[] = [];
  // 첫 스크립트는 U3 을 빼먹고, 수정 요청에서 바로잡는다. 검증 모델은 error 를 낸다
  const w = fakeText("gemini", (r) => {
    reqs.push(r);
    if (r.stage !== "script") return {};
    const sb = mockUnitStoryboard("t", r.beatSpec, r.units);
    for (const p of sb.episodes[0].panels) p.bubbles = p.bubbles.filter((b) => !b.units.includes(3));
    return { json: sb };
  });
  const v = fakeText("claude", () => ({ json: { verdict: "reject", issues: [{ panelId: "e1p02", severity: "error", type: "math_error", detail: "원고 문장 지적" }] } }));
  const store = memoryStore();
  const r = await runScriptStage(ctxOf(store, w, v), rawConcept(), { manuscript: ms });
  assert.deepEqual(reqs.map((x) => x.stage), ["outline", "script", "revise"]);
  assert.ok(reqs[1].promptVersion.endsWith("+units") && reqs[1].user.includes("U3 [teacher] 점이 움직인 자리는 선이 된다."));
  assert.ok(reqs[2].user.includes("빠진 원고: U3"));
  assert.equal(r.status, "script_review");
  const s = store.scripts[0];
  const texts = s.storyboard.episodes[0].panels.flatMap((p) => [...p.bubbles.map((b) => b.text), ...(p.narration ? [p.narration] : [])]);
  assert.deepEqual(texts, units.filter((u) => u.kind === "line" || u.kind === "note").map((u) => u.text)); // 원고 문장만, 순서대로, 빠짐없이
  assert.ok(s.storyboard.episodes[0].panels.every((p) => !p.formulas.length));
  assert.equal(s.storyboard.title, "도형의 기본");
  assert.deepEqual(s.verification!.issues.map((i) => i.severity), ["warning"]);
  assert.equal(s.verification!.verdict, "pass");
});

test("원고 단위: (narration: …) 은 줄 어디에 있어도 내레이션 단위(괄호·머리말은 뺀다)", () => {
  const u = parseUnits("[등장인물] 선생님(teacher)\n[진행]\n선생님: 앞이다. (narration: 뒤 문장) 다시 대사.\n선생님: (narration: 처음부터)\n(narration: 따로 줄)")!;
  assert.deepEqual(u.map((x) => [x.kind, x.speaker ?? null, x.text]), [
    ["line", "teacher", "앞이다."],
    ["note", null, "뒤 문장"],
    ["line", "teacher", "다시 대사."],
    ["note", null, "처음부터"],
    ["note", null, "따로 줄"],
  ]);
});

test("대사 줄 안에 섞인 이미지는 그 자리에서 나눈다", () => {
  const ms = "[등장인물] 선생님(teacher)\n[진행]\n선생님: 앞이다. <img src=\"https://x/a.png\" alt=\"A\"> 뒤이다.";
  const u = parseUnits(ms)!;
  assert.deepEqual(u.map((x) => [x.kind, x.speaker ?? null, x.text, x.image ?? null]), [
    ["line", "teacher", "앞이다.", null],
    ["image", null, "A", 1],
    ["line", "teacher", "뒤이다.", null],
  ]);
});

test("이미지 판서 패널의 내레이션에 원고 내레이션 단위를 넣으면 error, alt 가 비면 null", () => {
  const ms = "[등장인물] 선생님(teacher)\n[진행]\n선생님: 앞이다. <img src=\"https://x/a.png\"> (narration: 설명) 뒤이다.";
  const u = parseUnits(ms)!;
  const noteN = u.find((x) => x.kind === "note")!.n;
  const imgN = u.find((x) => x.kind === "image")!.n;
  const sb: UnitStoryboard = { title: "t", episodes: [{ no: 1, panels: [
    base("e1p01", "item", { bubbles: [{ units: [1], kind: "speech" }] }),
    base("e1p02", "item", { board: { kind: "image", unit: imgN }, narration: [noteN] }),
    base("e1p03", "item", { bubbles: [{ units: [u.length], kind: "speech" }] }),
  ] }] };
  const { storyboard, issues } = fillUnits(sb, u, ms, 1);
  assert.ok(issues.some((i) => i.detail.includes("이미지 판서 패널의 내레이션은 이미지 설명으로 채웁니다")));
  assert.equal(storyboard.episodes[0].panels[1].narration, null);
});
