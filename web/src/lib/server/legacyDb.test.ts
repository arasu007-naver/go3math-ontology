import assert from "node:assert/strict";
import { test } from "node:test";
import { withImageSrc } from "./legacyDb.ts";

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
