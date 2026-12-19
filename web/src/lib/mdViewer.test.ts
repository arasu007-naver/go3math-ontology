import test from "node:test";
import assert from "node:assert/strict";
import { DIRECT_MD_PREFIX, directMdKeyOf, normalizeDirectMdFileName, paginateDirectMdObjects } from "./mdViewer.ts";
import { MD_VIEWER_PAGE_SIZE, paginateMdKeys, isAllowedMdKey, sliceLines, lineStartOffset, splitMdChunks, MD_CHUNK_TARGET_LINES, tocKeyOf, stripImageLinkPaths, extractRemoteImageUrls, imageLinkFileName } from "./mdViewer.ts";

const fifty = Array.from({ length: 50 }, (_, i) => `mathpix/f${String(i).padStart(2, "0")}.md`);

test("paginate filters, sorts, names", () => {
  const r = paginateMdKeys(["mathpix/b.md", "mathpix/a.md", "mathpix/x.toc.json", "origin/c.md", "mathpix/sub/c.MD"], "mathpix/", 1);
  assert.equal(r.total, 3);
  assert.deepEqual(r.items.map((i) => i.key), ["mathpix/a.md", "mathpix/b.md", "mathpix/sub/c.MD"]);
  assert.deepEqual(r.items.map((i) => i.name), ["a.md", "b.md", "sub/c.MD"]);
});
test("paginate pages", () => {
  const r = paginateMdKeys(fifty, "mathpix/", 3);
  assert.equal(r.pageSize, 24);
  assert.equal(r.totalPages, 3);
  assert.equal(r.page, 3);
  assert.equal(r.items.length, 2);
  assert.equal(paginateMdKeys(fifty, "mathpix/", 99).page, 3);
  for (const p of [0, -1, NaN]) assert.equal(paginateMdKeys(fifty, "mathpix/", p).page, 1);
});
test("paginate empty", () => {
  const r = paginateMdKeys([], "mathpix/", 5);
  assert.equal(r.page, 1);
  assert.equal(r.total, 0);
  assert.equal(r.totalPages, 1);
  assert.deepEqual(r.items, []);
  assert.equal(MD_VIEWER_PAGE_SIZE, 24);
});
test("isAllowedMdKey", () => {
  assert.equal(isAllowedMdKey("mathpix/a.md", "mathpix/"), true);
  assert.equal(isAllowedMdKey("mathpix/../secret.md", "mathpix/"), false);
  assert.equal(isAllowedMdKey("origin/a.md", "mathpix/"), false);
  assert.equal(isAllowedMdKey("mathpix/a.pdf", "mathpix/"), false);
  assert.equal(isAllowedMdKey("mathpix\\a.md", "mathpix/"), false);
});
test("sliceLines", () => {
  assert.equal(sliceLines("l1\nl2\nl3\nl4", 3, 2), "l2\nl3");
  assert.equal(sliceLines("l1\nl2", 2, 9), "l2");
});
test("lineStartOffset", () => {
  assert.equal(lineStartOffset("ab\ncd\nef", 1), 0);
  assert.equal(lineStartOffset("ab\ncd\nef", 3), 6);
  assert.equal(lineStartOffset("ab\ncd\nef", 9), 6);
  assert.equal(lineStartOffset("ab\ncd\nef", 0), 0);
});

const chunkOf = (cs: ReturnType<typeof splitMdChunks>, needle: string) =>
  cs.findIndex((c) => c.text.split("\n").some((l) => l.trimEnd() === needle));
test("splitMdChunks basics", () => {
  assert.equal(MD_CHUNK_TARGET_LINES, 80);
  assert.deepEqual(splitMdChunks(""), []);
  assert.deepEqual(splitMdChunks("\n  \n"), []);
  const r = splitMdChunks("a\n\nb\n\nc", 1);
  assert.deepEqual(r.map((c) => c.text), ["a\n", "b\n", "c"]);
  assert.deepEqual(r.map((c) => c.startLine), [1, 3, 5]);
  assert.deepEqual(r.map((c) => c.endLine), [2, 4, 5]);
  const small = "# t\n\n" + "x\n\n".repeat(20);
  const s = splitMdChunks(small);
  assert.equal(s.length, 1);
  assert.equal(s[0].text, small);
  assert.equal(s[0].startLine, 1);
});
test("splitMdChunks invariants", () => {
  const text = Array.from({ length: 300 }, (_, i) => `para ${i}`).join("\n\n");
  const cs = splitMdChunks(text, 10);
  assert.ok(cs.length > 1);
  assert.equal(cs.map((c) => c.text).join("\n"), text);
  assert.equal(cs[0].startLine, 1);
  for (let i = 0; i < cs.length - 1; i++) assert.equal(cs[i + 1].startLine, cs[i].endLine + 1);
  assert.equal(cs[cs.length - 1].endLine, text.split("\n").length);
});
test("splitMdChunks keeps fence, math, indented continuation", () => {
  const fence = "intro\n\n```js\na\n\nb\n\nc\n```\n\nafter";
  let cs = splitMdChunks(fence, 1);
  assert.equal(chunkOf(cs, "```js"), chunkOf(cs, "```"));
  assert.equal(chunkOf(cs, "a"), chunkOf(cs, "c"));
  const math = "intro\n\n$$\na\n\nb\n$$\n\nafter";
  cs = splitMdChunks(math, 1);
  assert.equal(chunkOf(cs, "$$"), cs.findIndex((c) => c.text.trimEnd().endsWith("$$")));
  assert.equal(chunkOf(cs, "a"), chunkOf(cs, "b"));
  cs = splitMdChunks("- item\n\n  continued\n\nnext", 1);
  assert.equal(chunkOf(cs, "  continued"), chunkOf(cs, "- item"));
  assert.notEqual(chunkOf(cs, "next"), chunkOf(cs, "- item"));
});
test("tocKeyOf maps .md to .toc.json", () => {
  assert.equal(tocKeyOf("mathpix/X.md"), "mathpix/X.toc.json");
  assert.equal(tocKeyOf("mathpix/X.MD"), "mathpix/X.toc.json");
});

test("stripImageLinkPaths", () => {
  const s = stripImageLinkPaths;
  assert.equal(s("![그림](https://s3.qoolla.com/qoollastorage/a/b/fig1.png)"), "![그림](fig1.png)");
  assert.equal(s('![a](../img/fig.png "제목")'), '![a](fig.png "제목")');
  assert.equal(s("![a](<dir/my fig.png>)"), "![a](<my fig.png>)");
  assert.equal(s("![a](https://h/x/f.png?v=2#k)"), "![a](f.png)");
  assert.equal(s("![a](C:\\img\\fig.png)"), "![a](fig.png)");
  assert.equal(s('<img src="https://h/a/b/c.png" alt="c" width="960" />'), '<img src="c.png" alt="c" width="960" />');
  assert.equal(s("<IMG SRC='a/b.jpg'>"), "<IMG SRC='b.jpg'>");
  assert.equal(s("![a](x/1.png) 와 ![b](y/2.png)"), "![a](1.png) 와 ![b](2.png)");
  for (const same of ["[링크](https://h/a/page.html)", "![a](data:image/png;base64,AAAA/BBB)", "![a](https://h/)", "$x^2$\n| a | b |\n```\ncode\n```\r\n"]) assert.equal(s(same), same);
  assert.equal(s("a\n![a](x/1.png)\nb").split("\n").length, 3);
});

test("extractRemoteImageUrls", () => {
  assert.deepEqual(extractRemoteImageUrls("![a](https://s3.qoolla.com/qoollastorage/x/fig1.png) <img src='http://h/b/c.jpg'>"), ["https://s3.qoolla.com/qoollastorage/x/fig1.png", "http://h/b/c.jpg"]);
  assert.deepEqual(extractRemoteImageUrls("![a](https://h/1.png) ![b](https://h/1.png)"), ["https://h/1.png"]);
  assert.deepEqual(extractRemoteImageUrls("![a](<https://h/d/my fig.png>)"), ["https://h/d/my fig.png"]);
  for (const t of ["![a](images/a.png)", "![a](data:image/png;base64,AAAA)", "![a](https://h/)", "[링크](https://h/a.png)"]) assert.deepEqual(extractRemoteImageUrls(t), []);
  assert.equal(imageLinkFileName("https://h/x/f.png?v=2#k"), "f.png");
});

test("directMdKeyOf", () => {
  assert.equal(directMdKeyOf("노트.md"), "direct-md-files/노트.md");
  assert.equal(directMdKeyOf("a/b\\c.MD"), "direct-md-files/c.MD");
  assert.equal(directMdKeyOf("note.txt"), "direct-md-files/note.txt.md");
  assert.equal(directMdKeyOf("a.markdown"), "direct-md-files/a.markdown.md");
  assert.equal(directMdKeyOf(""), "direct-md-files/untitled.md");
  assert.equal(directMdKeyOf(".."), "direct-md-files/untitled.md");
  assert.equal(directMdKeyOf("노트.md".normalize("NFD")), "direct-md-files/노트.md");
});

test("paginateDirectMdObjects", () => {
  const objs = Array.from({ length: 8 }, (_, i) => ({
    key: `${DIRECT_MD_PREFIX}f${i}.md`,
    lastModified: new Date(1000000 + i * 1000).toISOString(),
    size: i,
  }));
  objs.push({ key: `${DIRECT_MD_PREFIX}x.txt`, lastModified: new Date(9e12).toISOString(), size: 1 });
  objs.push({ key: "other/a.md", lastModified: new Date(9e12).toISOString(), size: 1 });
  const r1 = paginateDirectMdObjects(objs, 1);
  assert.equal(r1.total, 8);
  assert.equal(r1.total_pages, 2);
  assert.equal(r1.page_size, 6);
  assert.deepEqual(r1.entries.map((e) => e.name), ["f7.md", "f6.md", "f5.md", "f4.md", "f3.md", "f2.md"]);
  assert.equal(paginateDirectMdObjects(objs, 2).entries.length, 2);
  assert.equal(paginateDirectMdObjects(objs, 0).page, 1);
  assert.equal(paginateDirectMdObjects(objs, 99).page, 2);
});

test("paginateDirectMdObjects dedupes NFC/NFD", () => {
  const k = `${DIRECT_MD_PREFIX}노트.md`;
  const r = paginateDirectMdObjects(
    [
      { key: k, lastModified: "2026-01-01T00:00:00.000Z", size: 1 },
      { key: k.normalize("NFD"), lastModified: "2026-02-01T00:00:00.000Z", size: 2 },
    ],
    1,
  );
  assert.equal(r.entries.length, 1);
  assert.equal(r.entries[0].updated_at, "2026-02-01T00:00:00.000Z");
});

test("normalizeDirectMdFileName", () => {
  assert.equal(normalizeDirectMdFileName("foo.md"), "foo.md");
  assert.equal(normalizeDirectMdFileName("../x.md"), "x.md");
  assert.equal(normalizeDirectMdFileName("a/b.md"), "b.md");
  assert.equal(normalizeDirectMdFileName("a\\b.md"), "b.md");
  assert.equal(normalizeDirectMdFileName("note.txt"), "note.md");
  assert.equal(normalizeDirectMdFileName("a.markdown"), "a.md");
  assert.equal(normalizeDirectMdFileName("note"), "note.md");
  assert.equal(normalizeDirectMdFileName("a.b.txt"), "a.b.md");
  assert.equal(normalizeDirectMdFileName("note.MD"), "note.MD");
  assert.equal(normalizeDirectMdFileName(""), null);
  assert.equal(normalizeDirectMdFileName(".hidden.md"), null);
  assert.equal(normalizeDirectMdFileName("a/"), null);
  assert.equal(normalizeDirectMdFileName("a\0b.md"), null);
});
