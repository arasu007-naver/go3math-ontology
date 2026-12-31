import assert from "node:assert/strict";
import { test } from "node:test";
import { formatModalImageTag, insertTextAtSelection } from "./modalImageInsert.ts";

test("formatModalImageTag produces exact <img src=\"...\" width=920 > tag", () => {
  assert.equal(
    formatModalImageTag("https://s3.qoolla.com/qoollastorage/image-source/20261231/abc.png"),
    '<img src="https://s3.qoolla.com/qoollastorage/image-source/20261231/abc.png" width=920 >'
  );
  assert.equal(
    formatModalImageTag('https://s3.qoolla.com/a"b.png'),
    '<img src="https://s3.qoolla.com/a&quot;b.png" width=920 >'
  );
});

test("insertTextAtSelection appends on new line when cursor is unset, and inserts at exact range when set", () => {
  const tag = '<img src="https://s3.qoolla.com/qoollastorage/image-source/1.png" width=920 >';

  const appended = insertTextAtSelection("<div>기존 본문</div>", tag, null, null);
  assert.equal(appended.value, `<div>기존 본문</div>\n${tag}`);
  assert.equal(appended.cursor, appended.value.length);

  const empty = insertTextAtSelection("", tag, null, null);
  assert.equal(empty.value, tag);

  const mid = insertTextAtSelection("앞내용 뒤내용", tag, 4, 4);
  assert.equal(mid.value, `앞내용 ${tag}뒤내용`);
  assert.equal(mid.cursor, 4 + tag.length);

  const replaced = insertTextAtSelection("가나다라", tag, 1, 3);
  assert.equal(replaced.value, `가${tag}라`);
});
