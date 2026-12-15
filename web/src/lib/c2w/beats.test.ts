import { test } from "node:test";
import assert from "node:assert/strict";
import { beatSpec, bigTitle, boardLines, countUnits, detectTemplate, extractImages, modelManuscript, pinImageNarration, pinOverviewBoard, plainLines } from "./beats.ts";
import { buildManuscript } from "./manuscript.ts";
import { BEATS, type Outline, type Panel, type Storyboard } from "./types.ts";

const cs = [{ title: "A", statement: "a" }, { title: "B", statement: "b" }, { title: "C", statement: "c" }];
const STEPS_MS = buildManuscript("steps", cs);
const LIST_MS = buildManuscript("list", cs.slice(0, 2));
const USER_STEPS = `[템플릿] 순서
[칠판 내용]
1단계: 제시문이나 문제 내용 내의 키워드 및 핵심 개념 파악
2단계: 아이디어 구상 및 전략 수립 (풀이의 방향 설계)
3단계: 풀이 전개 및 논리 서술 (점수를 얻는 핵심 과정)
4단계: 검토 및 확인`;

test("템플릿 판별: 첫 비어 있지 않은 줄의 [템플릿] 머리줄", () => {
  assert.equal(detectTemplate("\n  [템플릿] 순서\n본문"), "steps");
  assert.equal(detectTemplate("[템플릿] 열거"), "list");
  assert.equal(detectTemplate(undefined), "default");
  assert.equal(detectTemplate(null), "default");
  assert.equal(detectTemplate("원고X"), "default");
  assert.equal(detectTemplate("본문\n[템플릿] 순서"), "default");
});

test("단계·항목 수 세기", () => {
  assert.equal(countUnits(STEPS_MS, "steps"), 3); // [진행] 의 "서연: 1단계 …" 는 세지 않는다
  assert.equal(countUnits(LIST_MS, "list"), 2);
  assert.equal(countUnits(USER_STEPS, "steps"), 4);
  assert.equal(countUnits("[템플릿] 순서\n아무 단계 줄 없음", "steps"), 0);
  assert.equal(countUnits("원고", "default"), 0);
});

test("beatSpec: 템플릿별 beat 목록", () => {
  assert.deepEqual(beatSpec(STEPS_MS), { template: "steps", beats: ["situation", "overview", "step", "recap"], count: 3, images: [], optional: ["recap"] }); // [진행]이 있으면 recap 은 없어도 된다
  assert.deepEqual(beatSpec(LIST_MS), { template: "list", beats: ["overview", "item", "recap"], count: 2, images: [], optional: ["recap"] });
  assert.equal(beatSpec(USER_STEPS).optional, undefined);
  assert.deepEqual(beatSpec(undefined).beats, BEATS);
  assert.equal(beatSpec("원고X").template, "default");
});

// ── Task 2: 검증·프롬프트 ──
import { validateOutline } from "./validate.ts";
import { outlineRequest, scriptRequest } from "./prompt.ts";
import { buildBundle } from "./bundle.ts";
import { rawConcept } from "./testkit.ts";

const outlineOf = (kinds: [string, number?][]) => ({
  learningGoals: ["g"], prereqRecap: [], episodeCount: 1,
  beats: kinds.map(([kind, index]) => ({ kind, ...(index !== undefined ? { index, title: `t${index}` } : {}), summary: "s", sources: [] })),
});
const stepsSpec = beatSpec(STEPS_MS);

test("순서 개요 검증: 구조·번호·개수", () => {
  assert.equal(validateOutline(outlineOf([["situation"], ["overview"], ["step", 1], ["step", 2], ["step", 3], ["recap"]]), stepsSpec), null);
  assert.match(validateOutline(outlineOf([["situation"], ["overview"], ["step", 1], ["step", 2], ["step", 3]]), { ...stepsSpec, optional: undefined }) ?? "", /beat_missing:recap/);
  assert.equal(validateOutline(outlineOf([["situation"], ["overview"], ["step", 1], ["step", 2], ["step", 3]]), stepsSpec), null); // 원고 [진행]이 있으면 recap 생략 가능
  assert.match(validateOutline(outlineOf([["situation"], ["step", 1], ["overview"], ["step", 2], ["step", 3], ["recap"]]), stepsSpec) ?? "", /beat_order/);
  assert.match(validateOutline(outlineOf([["situation"], ["overview"], ["step", 1], ["step", 3], ["step", 2], ["recap"]]), stepsSpec) ?? "", /beat_index/);
  assert.match(validateOutline(outlineOf([["situation"], ["overview"], ["step"], ["step", 2], ["step", 3], ["recap"]]), stepsSpec) ?? "", /beat_index/);
  assert.match(validateOutline(outlineOf([["situation"], ["overview"], ["step", 1], ["step", 2], ["recap"]]), stepsSpec) ?? "", /beat_count:2\/3/);
  assert.match(validateOutline(outlineOf([["situation"], ["overview"], ["hook"], ["recap"]]), stepsSpec) ?? "", /schema:beat_kind:hook/);
  // 개수를 셀 수 없는 원고는 개수 검사를 건너뛴다
  assert.equal(validateOutline(outlineOf([["situation"], ["overview"], ["step", 1], ["step", 2], ["recap"]]), { ...stepsSpec, count: 0 }), null);
});

test("열거 개요 검증: 항목 순서 무관, 빠지면 오류", () => {
  const listSpec = beatSpec(LIST_MS);
  assert.equal(validateOutline(outlineOf([["overview"], ["item", 2], ["item", 1], ["recap"]]), listSpec), null);
  assert.match(validateOutline(outlineOf([["overview"], ["item", 2], ["item", 2], ["recap"]]), listSpec) ?? "", /beat_index/);
});

test("프롬프트: 템플릿별 지시문·스키마·버전", () => {
  const b = buildBundle(rawConcept()).bundle;
  const r = outlineRequest(b, STEPS_MS);
  assert.equal(r.promptVersion, "c2w-outline-v3+ms+steps");
  assert.deepEqual((r.schema as { properties: { beats: { items: { properties: { kind: { enum: string[] } } } } } }).properties.beats.items.properties.kind.enum, ["situation", "overview", "step", "recap"]);
  assert.ok(!r.system.includes("hook") && r.system.includes("overview"));
  assert.match(r.system, /3/);
  assert.equal(r.beatSpec?.template, "steps");
  assert.equal(outlineRequest(b).promptVersion, "c2w-outline-v3");
  assert.equal(outlineRequest(b, "원고X").promptVersion, "c2w-outline-v3+ms");
  assert.match(outlineRequest(b).system, /hook → intuition/);
  const o = outlineOf([["overview"], ["item", 1], ["item", 2], ["recap"]]) as unknown as Outline;
  const s = scriptRequest(b, o, LIST_MS);
  assert.equal(s.promptVersion, "c2w-script-v3+ms+list");
  assert.ok(!s.system.includes("summary_quiz"));
});

test("아주 큰 index 는 메모리를 쓰지 않고 beat 오류로 끝난다", () => {
  for (const big of [1e9, 2 ** 32, 1e300]) {
    const r = validateOutline(outlineOf([["situation"], ["overview"], ["step", 1], ["step", big], ["recap"]]), { ...stepsSpec, count: 0 });
    assert.match(r ?? "", /beat_index/);
  }
});

test("원고 단계 번호가 건너뛰어도(1,2,4) 1..3 으로 다시 매기면 통과하고, 지시문이 다시 매기라고 말한다", () => {
  const gapMs = "[템플릿] 순서\n[칠판 내용]\n1단계: a\n2단계: b\n4단계: d";
  const spec = beatSpec(gapMs);
  assert.equal(spec.count, 3);
  assert.equal(validateOutline(outlineOf([["situation"], ["overview"], ["step", 1], ["step", 2], ["step", 3], ["recap"]]), spec), null);
  assert.match(outlineRequest(buildBundle(rawConcept()).bundle, gapMs).system, /빈틈없이 다시 매긴다/);
});

test("열거: 같은 항목 번호가 떨어져서 다시 나오면 오류", () => {
  const listSpec = beatSpec(LIST_MS);
  assert.match(validateOutline(outlineOf([["overview"], ["item", 1], ["item", 2], ["item", 1], ["recap"]]), listSpec) ?? "", /beat_index/);
  assert.equal(validateOutline(outlineOf([["overview"], ["item", 2], ["item", 2], ["item", 1], ["recap"]]), listSpec), null); // 이어서 반복은 허용
});

test("열거 항목 세기: 머리줄 뒤 빈 줄, 번호 목록도 센다", () => {
  assert.equal(countUnits("[템플릿] 열거\n[칠판 내용]\n\n- a\n- b\n- c\n\n[진행]\n- x", "list"), 3);
  assert.equal(countUnits("[템플릿] 열거\n[칠판 내용]\n1. a\n2) b", "list"), 2);
});


// ── 판서: 원고(HTML/MD) 해석 ──
const HTML_MS = `<p>[템플릿] 순서</p><p>[대제목] 논술 문제 풀이</p><p>[칠판 내용]</p><p>1단계: 키워드 &amp; 핵심 개념</p><p>2단계: 전략</p>
<p><img alt="도형 A" src="https://ex.com/a.png"></p>
![그래프 B](https://ex.com/b.png "제목")
<img src='https://ex.com/a.png'/>`;

test("HTML 원고: 평문 줄로 바꿔 템플릿·단계·대제목을 읽는다", () => {
  assert.ok(plainLines(HTML_MS).includes("1단계: 키워드 & 핵심 개념"));
  assert.equal(detectTemplate(HTML_MS), "steps");
  assert.equal(countUnits(HTML_MS, "steps"), 2);
  assert.equal(bigTitle(HTML_MS), "논술 문제 풀이");
  assert.equal(bigTitle("[템플릿] 순서\n본문"), null);
  assert.equal(countUnits("<p>[템플릿] 열거</p><p>[칠판 내용]</p><ul><li>가</li><li>나</li></ul>", "list"), 2);
});

test("이미지 추출: img·md, 나온 순서, 같은 src 는 한 번", () => {
  assert.deepEqual(extractImages(HTML_MS), [{ src: "https://ex.com/a.png", alt: "도형 A" }, { src: "https://ex.com/b.png", alt: "그래프 B" }]);
  assert.deepEqual(beatSpec(HTML_MS).images.length, 2);
  assert.equal(beatSpec("원고 ![x](https://e.com/x.png)").images.length, 1); // default 도 이미지를 가진다
  const m = modelManuscript(HTML_MS);
  assert.ok(m.includes("[이미지 1: 도형 A]") && m.includes("[이미지 2: 그래프 B]"));
  assert.ok(!m.includes("https://ex.com"));
  assert.equal((m.match(/\[이미지 1/g) ?? []).length, 2); // 같은 이미지는 같은 번호
});

test("리뷰: 수식의 < > 는 태그가 아니다(평문·MD 원고는 줄만 나눈다)", () => {
  const ms = "[템플릿] 순서\n1단계: $x<y$ 확인\n2단계: 정리\n3단계: $y>0$ 이면 끝";
  assert.equal(countUnits(ms, "steps"), 3);
  assert.ok(plainLines(ms).includes("1단계: $x<y$ 확인"));
  assert.equal(countUnits("<p>[템플릿] 순서</p><p>1단계: a &lt; b</p><p>2단계: c</p>", "steps"), 2);
});

test("리뷰: 이미지 태그 경계 — 괄호 든 md 주소, alt 속 >, data-src, 대문자 IMG", () => {
  assert.deepEqual(extractImages("![p](https://x/a_(1).png)"), [{ src: "https://x/a_(1).png", alt: "p" }]);
  assert.deepEqual(extractImages('<img alt="a > b" src="https://x/b.png">'), [{ src: "https://x/b.png", alt: "a > b" }]);
  assert.deepEqual(extractImages('<IMG data-src="https://x/lazy.png" src="https://x/real.png">'), [{ src: "https://x/real.png", alt: "" }]);
});

const SHAPES_MS = `[템플릿] 열거
[장소] 강의실
[등장인물] 선생님(teacher), 서연(seoyeon, 학생), 민준(minjun, 학생)
[대주제] 도형의 기본
[칠판 내용]
- 점, 선, 그리고 면
- 도형
- 교선

[진행]
선생님: (칠판에 항목을 모두 판서한다)
서연: '도형의 기본'은(는) 무엇인가요?
선생님: 점이 움직인 자리는 선이 되고 선이 움직인 자리는 면이 된다.
*선에는 직선과 곡선이 있고, 면에는 평면과 곡면이 있다.`;

test("대제목: [대제목]·[대주제]·[대주체] 머리줄 모두", () => {
  assert.equal(bigTitle(SHAPES_MS), "도형의 기본");
  assert.equal(bigTitle("[대제목] 논술"), "논술");
  assert.equal(bigTitle("[대주체] 도형의 기본"), "도형의 기본");
  assert.deepEqual(boardLines(SHAPES_MS.replace("[대주제]", "[대주체]"))?.[0], "도형의 기본");
});

test("판서 줄: 대제목 다음에 [칠판 내용] 줄을 그대로", () => {
  assert.deepEqual(boardLines(SHAPES_MS), ["도형의 기본", "- 점, 선, 그리고 면", "- 도형", "- 교선"]);
  assert.deepEqual(boardLines(USER_STEPS), [
    "1단계: 제시문이나 문제 내용 내의 키워드 및 핵심 개념 파악",
    "2단계: 아이디어 구상 및 전략 수립 (풀이의 방향 설계)",
    "3단계: 풀이 전개 및 논리 서술 (점수를 얻는 핵심 과정)",
    "4단계: 검토 및 확인",
  ]); // 대제목이 없으면 칠판 내용만
  assert.equal(boardLines("[템플릿] 열거\n[진행]\n선생님: 안녕"), null); // 칠판 내용이 없으면 null
  assert.equal(boardLines("그냥 원고"), null); // default 템플릿
});

const panel = (id: string, beat: Panel["beat"], board?: Panel["board"]): Panel =>
  ({ id, beat, shot: "medium", aspect: "4:3", imagePrompt: "", characters: [], bubbles: [], formulas: [], narration: null, reservedAreas: [], altText: "", ...(board ? { board } : {}) }) as unknown as Panel;

test("overview 판서 고정: 모델이 바꾼 항목을 원고 칠판 내용으로 되돌린다", () => {
  const sb = {
    conceptId: 330,
    title: "t",
    episodes: [{ no: 1, panels: [
      panel("e1p01", "overview"),
      panel("e1p02", "overview", { kind: "text", lines: ["[도형의 기본]", "1. 점, 선, 그리고 면", "2. 직선과 곡선", "3. 평면과 곡면"], caption: "도형의 기본" }),
      panel("e1p03", "item", { kind: "text", lines: ["직선과 곡선"] }),
    ] }],
  } as unknown as Storyboard;
  const out = pinOverviewBoard(sb, SHAPES_MS);
  assert.deepEqual(out.episodes[0].panels[1].board?.lines, ["도형의 기본", "- 점, 선, 그리고 면", "- 도형", "- 교선"]);
  assert.deepEqual(out.episodes[0].panels[2].board?.lines, ["직선과 곡선"]); // overview 밖의 판서는 그대로
  assert.deepEqual(sb.episodes[0].panels[1].board?.lines?.[2], "2. 직선과 곡선"); // 입력은 바꾸지 않는다
  assert.equal(pinOverviewBoard(sb, "그냥 원고"), sb); // default 원고는 손대지 않는다
});

test("pinImageNarration: 이미지 판서 패널의 narration 을 alt 로, caption 은 지운다", () => {
  const ms = '<img src="https://x/a.png" alt=" 그림 A "> <img src="https://x/b.png">';
  const sb = { conceptId: 1, title: "t", episodes: [{ no: 1, panels: [
    panel("e1p01", "overview", { kind: "text", lines: ["a"], caption: "c" }),
    panel("e1p02", "item", { kind: "image", image: 1, caption: "x" }),
    panel("e1p03", "item", { kind: "image", image: 2 }),
    panel("e1p04", "item", { kind: "image", image: 3 }),
  ] }] } as unknown as Storyboard;
  sb.episodes[0].panels[2].narration = "모델";
  const out = pinImageNarration(sb, ms);
  const p = out.episodes[0].panels;
  assert.equal(p[1].narration, "그림 A");
  assert.equal(p[1].board?.caption, undefined);
  assert.equal(p[2].narration, null);
  assert.equal(p[3].narration, null); // 범위 밖은 그대로
  assert.equal(p[0].board?.caption, "c");
  assert.equal(sb.episodes[0].panels[1].board?.caption, "x");
  assert.equal(pinImageNarration(sb, "그냥"), sb);
});
