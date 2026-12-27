import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  applyStarts,
  buildJevQualityBody,
  buildUserPrompt,
  enforceIntroSplits,
  fallbackStarts,
  tokenizeSolution,
  validateSolutionChunks,
} from "./solutionChunker.mjs";

describe("tokenizeSolution", () => {
  it("preserves 100% exact string concatenation on LaTeX + HTML + img", () => {
    const raw = `<div>꼭짓점 A에서 $\\overline{ BC }$ 에 내린 수선의
<img src="https://example.com/a.jpg" alt=""/>
발을 H라 하면 $\\triangle ABH$ 에서</div>
<div>$$\\begin{aligned}
\\overline{AH} &= 15\\sqrt{3}
\\end{aligned}$$</div>
<div>따라서 답은 $0.5$이다.</div>`;

    const units = tokenizeSolution(raw);
    assert.equal(units.join(""), raw);
    assert.ok(units.length >= 4);
    // Display math should not be split internally
    assert.ok(units.some((u) => u.includes("\\begin{aligned}") && u.includes("\\end{aligned}")));
    // Decimal 0.5 should not be split
    assert.ok(units.some((u) => u.includes("$0.5$")));
  });

  it("handles AsciiMath backtick blocks including adjacent backticks and unclosed legacy <div>", () => {
    const raw =
      '<div> ⑤ <br/> `{z_1}/{z_2}`이 순허수이면 `{z_1}/{z_2}=ai(ane0)`즉, `z_1=z_2ai`에서 `|z_1|=|z_2||a|``arg(z_{1})=arg(z_{2})±{pi}/{2}`따라서, 두 직선은 수직이다.<div><img hwp-img-id="BIN0017" /></div>';
    const units = tokenizeSolution(raw);
    assert.equal(units.join(""), raw);
    // Intro "순허수이면" creates a candidate boundary before the result equation
    assert.ok(units.some((u) => u.includes("순허수이면")));
    const fb = fallbackStarts(units);
    const applied = applyStarts(units, fb);
    assert.equal(applied.ok, true);
    assert.equal(applied.chunks.join(""), raw);
    const val = validateSolutionChunks(raw, applied.chunks);
    assert.equal(val.ok, true, JSON.stringify(val.errors));
  });

  it("separates intro cues from following equations as candidate units", () => {
    const raw = "양변을 $x$에 대하여 미분하면 $$f'(x)=3x^2-6x$$이다.";
    const units = tokenizeSolution(raw);
    assert.equal(units.join(""), raw);
    assert.ok(units.length >= 2);
    assert.equal(units[0].trim(), "양변을 $x$에 대하여 미분하면");
    assert.ok(units[1].includes("$$f'(x)=3x^2-6x$$"));
  });
});

describe("applyStarts", () => {
  it("validates starts strictly and reconstructs losslessly", () => {
    const units = ["A ", "B ", "C ", "D"];
    assert.equal(applyStarts(units, []).ok, false);
    assert.equal(applyStarts(units, [1, 2]).ok, false);
    assert.equal(applyStarts(units, [0, 2, 2]).ok, false);
    assert.equal(applyStarts(units, [0, 4]).ok, false);
    assert.equal(applyStarts(units, [0, 1.5]).ok, false);

    const res = applyStarts(units, [0, 1, 3]);
    assert.equal(res.ok, true);
    assert.deepEqual(res.chunks, ["A ", "B C ", "D"]);
    assert.equal(res.chunks.join(""), units.join(""));
  });

  it("enforceIntroSplits splits unsplit '~이므로' cues while preserving label colons like '출제의도 :'", () => {
    const raw =
      "<div>[힌트] 약수의 개수가 2인 자연수는 소수이다.<br /></div>\n<div>약수가 2개인 수는 소수이므로 30 미만의 수 중 소수는 2, 3, 5, 7, 11, 13, 17, 19, 23, 29의 10개이다.</div>";
    const units = tokenizeSolution(raw);
    const enforced = enforceIntroSplits(units, [0, 1]);
    assert.deepEqual(enforced, [0, 1, 2]);
    const applied = applyStarts(units, enforced);
    assert.equal(applied.chunks.join(""), raw);
    assert.ok(applied.chunks[1].includes("소수이므로"));
    assert.ok(applied.chunks[2].startsWith("30 미만의 수"));

    const labelRaw = "<div>출제의도 : 집합의 원소의 개수를 구할 수 있는가? <br /> `A=B`이므로 `n(A)=3`</div>";
    const labelUnits = tokenizeSolution(labelRaw);
    const labelEnforced = enforceIntroSplits(labelUnits, [0]);
    const labelChunks = applyStarts(labelUnits, labelEnforced).chunks;
    assert.equal(labelChunks.join(""), labelRaw);
    // "출제의도 :" should NOT be isolated as a standalone chunk
    assert.ok(!labelChunks.some((c) => c.replace(/<[^>]+>/g, "").trim() === "출제의도 :"));
    // "`A=B`이므로" SHOULD be separated from "`n(A)=3`"
    assert.ok(labelChunks.some((c) => c.includes("`A=B`이므로") && !c.includes("`n(A)=3`")));
  });
});

describe("validateSolutionChunks", () => {
  it("detects hallucinated or altered text with exact chunkIndex", () => {
    const raw = "양변을 미분하면 $f'(x)=2x$이다.";
    const tampered = ["양변을 미분하면", "힌트: $f'(x)=2x$이다."];
    const res = validateSolutionChunks(raw, tampered);
    assert.equal(res.ok, false);
    assert.equal(res.errors[0].code, "NOT_LOSSLESS");
    assert.equal(res.errors[0].chunkIndex, 1);
  });

  it("detects broken math delimiters (LaTeX and backtick)", () => {
    const raw1 = "식 $a+b=1$이다.";
    const broken1 = ["식 $a+b", "=1$이다."];
    const res1 = validateSolutionChunks(raw1, broken1);
    assert.equal(res1.ok, false);
    assert.ok(res1.errors.some((e) => e.code === "BROKEN_MATH"));

    const raw2 = "식 `x^2 + 1 = 0`이다.";
    const broken2 = ["식 `x^2 +", " 1 = 0`이다."];
    const res2 = validateSolutionChunks(raw2, broken2);
    assert.equal(res2.ok, false);
    assert.ok(res2.errors.some((e) => e.code === "BROKEN_MATH"));
  });

  it("does NOT false-positive on math inequalities (<, >) or text arrows (->) as broken HTML", () => {
    const raw = "조건에서 $0 < x < 1$이고 `a > b`이다. -> 항상 성립한다.";
    const chunks = ["조건에서 $0 < x < 1$이고 `a > b`이다.", " -> 항상 성립한다."];
    const res = validateSolutionChunks(raw, chunks);
    assert.equal(res.ok, true, JSON.stringify(res.errors));
  });

  it("keeps HTML <table> (증감표) intact as an atomic unit without splitting rows", () => {
    const raw =
      '증감을 표로 나타내면<table><tr><td>`x`</td><td>`0`</td></tr><tr><td>`f\'(x)`</td><td>`+`</td></tr></table>따라서 증가한다.';
    const units = tokenizeSolution(raw);
    assert.equal(units.join(""), raw);
    assert.ok(units.some((u) => u.startsWith("<table") && u.endsWith("</table>")));
    const applied = applyStarts(units, fallbackStarts(units));
    const res = validateSolutionChunks(raw, applied.chunks);
    assert.equal(res.ok, true, JSON.stringify(res.errors));
  });

  it("detects torn HTML tags", () => {
    const raw = '그림 <img src="a.jpg" alt="x"/> 참조';
    const broken = ['그림 <img src="a.jpg"', ' alt="x"/> 참조'];
    const res = validateSolutionChunks(raw, broken);
    assert.equal(res.ok, false);
    assert.ok(res.errors.some((e) => e.code === "BROKEN_HTML"));
  });

  it("emits soft warnings for lonely connector and unsplit intro+display math", () => {
    const raw = "따라서 양변을 미분하면 $$f'(x)=2x$$";
    const chunks = ["따라서", " 양변을 미분하면 $$f'(x)=2x$$"];
    const res = validateSolutionChunks(raw, chunks);
    assert.equal(res.ok, true);
    assert.ok(res.warnings.some((w) => w.code === "LONELY_CONNECTOR"));
    assert.ok(res.warnings.some((w) => w.code === "UNSPLIT_INTRO_WITH_DISPLAY_MATH"));
  });
});

describe("prompt & JEV builders", () => {
  it("builds numbered prompt and JEV quality payload cleanly", () => {
    const units = ["양변을 미분하면 ", "$$f'(x)=2x$$"];
    const userPrompt = buildUserPrompt(units);
    assert.ok(userPrompt.includes("[0] 양변을 미분하면"));
    assert.ok(userPrompt.includes("[1] $$f'(x)=2x$$"));

    const jev = buildJevQualityBody("jev-latest", 101, units.join(""), units);
    assert.equal(jev.model, "jev-latest");
    assert.equal(jev.questions.intro_split.type, "choice");
    assert.ok("not_applicable" in jev.questions.intro_split.criteria);
    assert.equal(jev.questions.breath_rhythm.type, "choice");
  });
});
