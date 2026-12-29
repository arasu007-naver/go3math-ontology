import assert from "node:assert/strict";
import { test } from "node:test";
import { conceptStatementView, withImageSrc } from "./legacyDb.ts";

const B = "https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images";

test("hwp-img-id 에 src 합성, 다른 속성 유지", () => {
  const r = withImageSrc('<p>A<img hwp-img-id="BIN0001" style="width:100px"/></p>', "2024/q1");
  assert.ok(r.includes(`src="${B}/2024/q1/BIN0001.jpg"`));
  assert.ok(r.includes('style="width:100px"'));
  assert.ok(!r.includes("hwp-img-id"));
});
test("이스케이프된 따옴표와 기존 src 교체", () => {
  assert.ok(withImageSrc('<img hwp-img-id=\\"BIN0002\\">', "p").includes(`${B}/p/BIN0002.jpg`));
  const r = withImageSrc('<img src="old.png" hwp-img-id="X">', "p");
  assert.ok(!r.includes("old.png"));
  assert.ok(r.includes(`${B}/p/X.jpg`));
});
test("imgPath 없음/빈 html", () => {
  const h = '<img hwp-img-id="A">';
  assert.equal(withImageSrc(h, null), h);
  assert.equal(withImageSrc(h, ""), h);
  assert.equal(withImageSrc(null, "p"), "");
});
test("무관한 img·수식 유지, script 제거", () => {
  const h = '<img src="https://x/y.png"> `a+b` $x$';
  assert.equal(withImageSrc(h, "p"), h);
  assert.equal(withImageSrc("a<script>alert(1)</script>b", "p"), "ab");
});

test("conceptStatementView: statement 의 hwp-img-id", () => {
  const r = conceptStatementView('<p>A<img hwp-img-id="BIN1"/></p>', null, "p/q");
  assert.ok(r.statementHtml.includes(`src="${B}/p/q/BIN1.jpg"`));
  assert.ok(!r.statementHtml.includes("hwp-img-id"));
  assert.deepEqual(r.images, [`${B}/p/q/BIN1.jpg`]);
});
test("conceptStatementView: html_statement 선택", () => {
  const r = conceptStatementView("<p>텍스트만</p>", '<p>텍스트<img hwp-img-id="X"></p>', "d");
  assert.ok(r.statementHtml.includes(`${B}/d/X.jpg`));
  assert.ok(r.images.includes(`${B}/d/X.jpg`));
});
test("conceptStatementView: standalone suhak-dokbon html_statement 는 수정된 raw statement 를 가리지 않는다", () => {
  const r = conceptStatementView(
    "<div>수정된 설명</div>",
    '<!-- suhak-dokbon-v1:start --><div><img src="https://e.com/dokbon.png"/></div><!-- suhak-dokbon-v1:end -->',
    null
  );
  assert.equal(r.statementHtml, "<div>수정된 설명</div>");
});
test("conceptStatementView: 절대 src", () => {
  const r = conceptStatementView('<img src="https://e.com/a.png"> `a+b`', null, null);
  assert.deepEqual(r.images, ["https://e.com/a.png"]);
  assert.ok(r.statementHtml.includes("https://e.com/a.png") && r.statementHtml.includes("`a+b`"));
});
test("conceptStatementView: script 제거, 중복 제거, 빈 입력", () => {
  assert.ok(!conceptStatementView("a<script>x</script>b", null, "p").statementHtml.includes("<script"));
  const h = '<img hwp-img-id="Z">';
  assert.equal(conceptStatementView(h, h, "p").images.length, 1);
  assert.deepEqual(conceptStatementView(null, null, null), { statementHtml: "", images: [] });
});
