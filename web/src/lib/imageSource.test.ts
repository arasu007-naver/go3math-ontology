import { test } from "node:test";
import assert from "node:assert/strict";
import { altOf, fileNameOf, publicUrlOf, toHtmlImgTag, toMdImageLink } from "./imageSource.ts";

const item = { url: "https://s3.qoolla.com/qoollastorage/image-source/20261219/a.png", file_name: "원.png" };

test("altOf: 확장자 제거와 특수문자 제거", () => {
  assert.equal(altOf("원.png"), "원");
  assert.equal(altOf('a[b]"c<d>\ne.jpg'), "abcde");
  assert.equal(altOf("a.b.png"), "a.b");
});

test("toHtmlImgTag", () => {
  assert.equal(toHtmlImgTag(item), `<img src="${item.url}" alt="원" width="960" />`);
  assert.equal(toHtmlImgTag({ url: item.url, file_name: "A&B.png" }), `<img src="${item.url}" alt="A&amp;B" width="960" />`);
});

test("toMdImageLink", () => {
  assert.equal(toMdImageLink(item), `![원](${item.url})`);
});

test("publicUrlOf: 경로 조각 인코딩", () => {
  assert.equal(publicUrlOf("image-source/20261219/a b.png"), "https://s3.qoolla.com/qoollastorage/image-source/20261219/a%20b.png");
  assert.equal(publicUrlOf("x/한글.png", "http://h/b/"), "http://h/b/x/%ED%95%9C%EA%B8%80.png");
});

test("fileNameOf: 경로를 뺀 파일명(확장자 유지)", () => {
  assert.equal(fileNameOf("image-source/20261219/abc.png"), "abc.png");
  assert.equal(fileNameOf("a.b.png"), "a.b.png");
  assert.equal(fileNameOf("x\\y\\z.jpg"), "z.jpg");
});
