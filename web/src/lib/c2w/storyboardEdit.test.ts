import { test } from "node:test";
import assert from "node:assert/strict";
import { insertEpisode, insertPanels, newPanelId, parsePanelsInput } from "./storyboardEdit.ts";
import type { Panel, Storyboard } from "./types.ts";

const P = (id: string) => ({ id }) as unknown as Panel;
const sb = (): Storyboard => ({ title: "t", episodes: [{ no: 1, panels: [P("e1p01"), P("e1p02")] }, { no: 2, panels: [P("e2p01")] }] }) as unknown as Storyboard;
const ids = (s: Storyboard) => s.episodes.map((e) => e.panels.map((p) => p.id));

test("parsePanelsInput: {panels:[...]} 와 배열을 받고, 그 밖은 오류 문자열", () => {
  assert.deepEqual(parsePanelsInput('{"panels":[{"id":"a"}]}'), { panels: [{ id: "a" }] });
  assert.deepEqual(parsePanelsInput('[{"id":"a"}]'), { panels: [{ id: "a" }] });
  assert.equal(parsePanelsInput("{"), "JSON 형식이 아닙니다.");
  assert.equal(parsePanelsInput('{"panels":[]}'), '{"panels":[...]} 형식의 패널 1개 이상이 필요합니다.');
  assert.equal(parsePanelsInput('{"x":1}'), '{"panels":[...]} 형식의 패널 1개 이상이 필요합니다.');
});

test("insertPanels: 지정 패널 앞에 넣고 원본은 바꾸지 않는다", () => {
  const s = sb();
  const next = insertPanels(s, 0, 1, [P("n1"), P("n2")]);
  assert.deepEqual(ids(next), [["e1p01", "n1", "n2", "e1p02"], ["e2p01"]]);
  assert.deepEqual(ids(s), [["e1p01", "e1p02"], ["e2p01"]]);
  assert.deepEqual(ids(insertPanels(s, 1, 0, [P("n1")])), [["e1p01", "e1p02"], ["n1", "e2p01"]]);
});

test("insertEpisode: 위치에 에피소드를 넣고 no 를 1부터 다시 매긴다", () => {
  const next = insertEpisode(sb(), 1, [P("n1")]);
  assert.deepEqual(ids(next), [["e1p01", "e1p02"], ["n1"], ["e2p01"]]);
  assert.deepEqual(next.episodes.map((e) => e.no), [1, 2, 3]);
});

test("newPanelId: 기존 id 와 겹치지 않는 new{k}p1", () => {
  assert.equal(newPanelId(sb()), "new1p1");
  const s = insertPanels(sb(), 0, 0, [P("new1p1")]);
  assert.equal(newPanelId(s), "new2p1");
});
