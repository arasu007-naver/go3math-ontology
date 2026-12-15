import { test } from "node:test";
import assert from "node:assert/strict";
import { versionParam, viewerEpisodes } from "./viewer.ts";
import type { Manifest } from "./runner.ts";

const manifest = {
  width: 800,
  episodes: [
    {
      no: 1, height: 2374, stripKey: "s",
      segments: [
        { no: 1, top: 0, height: 1187, panelIds: ["e1p01"], key: "k/seg-1.webp", bytes: 1, format: "webp" },
        { no: 2, top: 1187, height: 1187, panelIds: ["e1p02", "e1p03"], key: "k/seg-2.webp", bytes: 1, format: "webp" },
      ],
    },
  ],
  panels: [
    { id: "e1p01", altText: "교실 장면" },
    { id: "e1p02", altText: "칠판 앞 선생님" },
    { id: "e1p03", altText: "" },
  ],
  textLayer: [
    { panelId: "e1p01", bubbles: [{ speaker: "seoyeon", kind: "speech", text: "어디서부터 해요?" }, { speaker: null, kind: "narration", text: "시험 날" }] },
    { panelId: "e1p02", bubbles: [] },
  ],
} as unknown as Manifest;

test("viewerEpisodes: 세그먼트 순서대로 자산 id·크기·대체 텍스트·대사를 붙인다", () => {
  const eps = viewerEpisodes(manifest, new Map([["k/seg-1.webp", 11], ["k/seg-2.webp", 12]]));
  assert.equal(eps.length, 1);
  assert.deepEqual(eps[0].segments.map((s) => [s.assetId, s.width, s.height]), [[11, 800, 1187], [12, 800, 1187]]);
  assert.equal(eps[0].segments[0].alt, "교실 장면");
  assert.equal(eps[0].segments[1].alt, "칠판 앞 선생님"); // 빈 altText 는 건너뛴다
  assert.deepEqual(eps[0].segments[0].lines, ["서연: 어디서부터 해요?", "시험 날"]);
});

test("viewerEpisodes: 자산이 없는 세그먼트는 assetId null", () => {
  const eps = viewerEpisodes(manifest, new Map([["k/seg-1.webp", 11]]));
  assert.equal(eps[0].segments[1].assetId, null);
});

test("버전 파라미터: 없으면 활성 게시본(null), 양의 정수면 그 버전, 그 외는 잘못된 값(undefined)", () => {
  assert.equal(versionParam(undefined), null);
  assert.equal(versionParam(""), null);
  assert.equal(versionParam("1"), 1);
  assert.equal(versionParam("12"), 12);
  assert.equal(versionParam(["2", "3"]), 2); // ?v=2&v=3 → 첫 값
  for (const bad of ["0", "-1", "1.5", "abc", "1e3", " 2", "99999999999"]) assert.equal(versionParam(bad), undefined, bad);
});
