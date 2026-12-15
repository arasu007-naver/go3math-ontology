// 게시된 웹툰 뷰어용 데이터(순수 함수). 매니페스트의 세로 스크롤 세그먼트를 순서대로 늘어놓고,
// 세그먼트마다 이미지 자산 id, 크기, 패널 대체 텍스트, 화면 낭독용 대사를 붙인다.
import { DEFAULT_BIBLE } from "./bible.ts";
import type { Manifest } from "./runner.ts";

export type ViewerSegment = { key: string; assetId: number | null; width: number; height: number; alt: string; lines: string[] };
export type ViewerEpisode = { no: number; segments: ViewerSegment[] };

const NAMES = new Map(DEFAULT_BIBLE.characters.map((c) => [c.id, c.name]));

export function viewerEpisodes(manifest: Manifest, assetIds: Map<string, number>): ViewerEpisode[] {
  const alt = new Map(manifest.panels.map((p) => [p.id, p.altText?.trim() ?? ""]));
  const text = new Map(manifest.textLayer.map((l) => [l.panelId, l.bubbles]));
  return manifest.episodes.map((e) => ({
    no: e.no,
    segments: e.segments.map((s) => ({
      key: s.key,
      assetId: assetIds.get(s.key) ?? null,
      width: manifest.width,
      height: s.height,
      alt: s.panelIds.map((id) => alt.get(id)).filter(Boolean).join(" / "),
      lines: s.panelIds.flatMap((id) => (text.get(id) ?? []).map((b) => (b.speaker ? `${NAMES.get(b.speaker) ?? b.speaker}: ${b.text}` : b.text))),
    })),
  }));
}

// 뷰어 주소의 ?v= (게시 버전). 없으면 null(활성 게시본), 양의 정수면 그 버전, 그 외는 undefined(잘못된 주소 → 404)
export function versionParam(v: string | string[] | undefined): number | null | undefined {
  const s = Array.isArray(v) ? v[0] : v;
  if (s === undefined || s === "") return null;
  if (!/^[1-9]\d{0,8}$/.test(s)) return undefined;
  return Number(s);
}
