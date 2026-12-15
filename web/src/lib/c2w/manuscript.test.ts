import { test } from "node:test";
import assert from "node:assert/strict";
import { buildDraft, buildManuscript, statementParts } from "./manuscript.ts";

const cs = [{ title: "A", statement: "a내용\n둘째줄" }, { title: "B", statement: "b" }, { title: "C", statement: "" }];

test("steps: 대제목 줄, 당황 → 대제목 질문 → 판서 → 단계별 세부 질문 → 정리", () => {
  const t = buildManuscript("steps", cs).split("\n");
  assert.equal(t[0], "[템플릿] 순서");
  assert.equal(t[t.indexOf("[칠판 내용]") - 1], "[대제목] A"); // [칠판 내용] 바로 윗줄 = 첫 개념 제목
  assert.equal(t.filter((l) => l.startsWith("[대제목]")).length, 1);
  assert.ok(t.includes("1단계: A") && t.includes("3단계: C"));
  const i = t.indexOf("[진행]");
  assert.match(t[i + 1], /^서연: .*당황/);
  assert.match(t[i + 2], /^민준: 선생님, .*어떻게 해야/);
  assert.match(t[i + 3], /^선생님: \(칠판에 1단계부터 3단계까지 판서한다\)/);
  assert.equal(t[i + 4], "서연: 1단계 'A'에서는 구체적으로 무엇을 하나요?");
  assert.equal(t[i + 5], "선생님: a내용");
  assert.equal(t[i + 6], "둘째줄");
  assert.equal(t[i + 7], "민준: 2단계 'B'에서는 구체적으로 무엇을 하나요?");
  assert.equal(t[i + 10], "선생님: (개념 내용 없음)");
  assert.match(t[t.length - 1], /^선생님: .*정리하면/);
});

test("list 형식", () => {
  const t = buildManuscript("list", cs).split("\n");
  assert.equal(t[0], "[템플릿] 열거");
  assert.equal(t[t.indexOf("[칠판 내용]") - 1], "[대제목] A");
  assert.deepEqual(t.slice(t.indexOf("[칠판 내용]") + 1, t.indexOf("[칠판 내용]") + 4), ["- A", "- B", "- C"]);
  assert.ok(t.includes("서연: 'A'은(는) 무엇인가요?"));
  assert.equal(t[t.indexOf("[진행]") + 1], "선생님: (칠판에 항목을 모두 판서한다)");
});

test("'*' 이후 문장은 (narration: …)으로(순서·열거 모두, '*' 는 뺀다)", () => {
  const ns = [{ title: "A", statement: "본문이다.\n*보충 설명이다." }, { title: "B", statement: "앞. *뒤 문장" }, { title: "C", statement: "*처음부터 보충" }];
  for (const kind of ["steps", "list"] as const) {
    const t = buildManuscript(kind, ns).split("\n");
    assert.ok(t.includes("(narration: 보충 설명이다.)"), kind);
    assert.ok(t.includes("선생님: 앞. (narration: 뒤 문장)"), kind);
    assert.ok(t.includes("선생님: (narration: 처음부터 보충)"), kind);
    assert.ok(!t.some((l) => l.includes("*")), kind);
  }
});

test("statementHtml 의 이미지는 원래 위치에 단독 <img> 줄로", () => {
  const html = '<p>앞 문장</p><img src="https://ex.com/a.png?x=1&y=2" alt="그림 A"><p>뒤 문장</p>';
  const t = buildManuscript("steps", [{ title: "A", statement: "앞 문장\n뒤 문장", statementHtml: html }]).split("\n");
  const i = t.indexOf("선생님: 앞 문장");
  assert.ok(i > 0);
  assert.equal(t[i + 1], '<img src="https://ex.com/a.png?x=1&amp;y=2" alt="그림 A">');
  assert.equal(t[i + 2], "선생님: 뒤 문장");
});

test("statementHtml 에 이미지가 없으면 statementHtml 없이 만든 것과 같다", () => {
  const base = [{ title: "A", statement: "a내용" }];
  assert.equal(buildManuscript("list", [{ ...base[0], statementHtml: "<p>a내용</p>" }]), buildManuscript("list", base));
  assert.equal(buildManuscript("list", [{ ...base[0], statementHtml: '<img src="hwp:1">' }]), buildManuscript("list", base)); // 절대 주소가 아닌 이미지
});

test("statementParts: 글 없이 이미지만이면 (개념 내용 없음) 줄이 앞에", () => {
  assert.deepEqual(statementParts('<img src="https://x/a.png" alt="A">'), [{ kind: "image", src: "https://x/a.png", alt: "A" }]);
  assert.ok(buildManuscript("steps", [{ title: "A", statement: "", statementHtml: '<img src="https://x/a.png">' }]).includes('선생님: (개념 내용 없음)\n<img src="https://x/a.png" alt="">'));
});

const DRAFT_HTML = '<p>앞 문장</p><img src="https://ex.com/a.png" alt="그림 A"><p>뒤 문장</p>';
const DRAFT_MS = '제목: A\n내용: 앞 문장\n<img src="https://ex.com/a.png" alt="그림 A">\n뒤 문장';

test("buildDraft: 제목/내용, 이미지는 원래 위치의 <img> 줄", () => {
  assert.equal(buildDraft({ title: "A", statement: "내용이다" }), "제목: A\n내용: 내용이다");
  assert.equal(buildDraft({ title: "A", statement: "앞 문장 뒤 문장", statementHtml: DRAFT_HTML }), DRAFT_MS);
  assert.equal(buildDraft({ title: "A", statement: "내용이다", statementHtml: "<p>내용이다</p>" }), buildDraft({ title: "A", statement: "내용이다" }));
  assert.equal(buildDraft({ title: "A", statement: "" }), "제목: A\n내용:");
});

test("buildDraft 원고: default 템플릿·모델 경로, 이미지 패널 narration = alt", async () => {
  const { detectTemplate, extractImages } = await import("./beats.ts");
  const { parseUnits } = await import("./msUnits.ts");
  const { runScriptStage } = await import("./runner.ts");
  const { ctxOf, fakeText, memoryStore, rawConcept } = await import("./testkit.ts");
  assert.equal(detectTemplate(DRAFT_MS), "default");
  assert.equal(parseUnits(DRAFT_MS), null);
  assert.deepEqual(extractImages(DRAFT_MS), [{ src: "https://ex.com/a.png", alt: "그림 A" }]);
  for (const [alt, want] of [["그림 A", "그림 A"], ["", null]] as const) {
    const store = memoryStore();
    const ms = buildDraft({ title: "A", statement: "x", statementHtml: `<p>앞</p><img src="https://ex.com/a.png" alt="${alt}"><p>뒤</p>` });
    await runScriptStage(ctxOf(store, fakeText("gemini"), fakeText("claude")), rawConcept(), { manuscript: ms });
    const imgs = store.scripts[0].storyboard.episodes.flatMap((e) => e.panels).filter((p) => p.board?.kind === "image");
    assert.equal(imgs.length, 1);
    assert.equal(imgs[0].board!.image, 1);
    assert.equal(imgs[0].narration, want);
  }
});

test("묶음 본문이 비면 개념 원본(statementHtml)의 글을 쓴다", () => {
  const src = "<p>첫 줄</p><p>둘째 줄 * 보충</p>";
  assert.equal(buildDraft({ title: "A", statement: "", statementHtml: src }), "제목: A\n내용: 첫 줄\n둘째 줄 * 보충");
  assert.equal(buildDraft({ title: "A", statement: "", statementHtml: "평문 원본" }), "제목: A\n내용: 평문 원본");
  assert.ok(buildManuscript("list", [{ title: "A", statement: "", statementHtml: src }]).includes("선생님: 첫 줄\n둘째 줄 (narration: 보충)"));
  assert.equal(buildDraft({ title: "A", statement: "묶음 본문", statementHtml: src }), "제목: A\n내용: 묶음 본문"); // 묶음이 있으면 그대로
});
