// 사람이 스크립트(storyboard)에 에피소드·패널을 끼워 넣는 순수 함수. 원본은 바꾸지 않고 새 storyboard 를 돌려준다.
import type { Panel, Storyboard } from "./types.ts";

const PANELS_REQUIRED = '{"panels":[...]} 형식의 패널 1개 이상이 필요합니다.';

// 모달 textarea 의 JSON → 패널 배열. {"panels":[...]} 또는 [...] 를 받는다. 실패하면 오류 문자열.
export function parsePanelsInput(text: string): { panels: Panel[] } | string {
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    return "JSON 형식이 아닙니다.";
  }
  const np = Array.isArray(parsed) ? parsed : parsed && typeof parsed === "object" && Array.isArray((parsed as { panels?: unknown }).panels) ? (parsed as { panels: unknown[] }).panels : null;
  if (!np || np.length === 0) return PANELS_REQUIRED;
  return { panels: np as Panel[] };
}

// episodeIndex 위치에 에피소드를 넣고 no 를 1부터 다시 매긴다
export function insertEpisode(sb: Storyboard, episodeIndex: number, panels: Panel[]): Storyboard {
  const next = structuredClone(sb);
  next.episodes.splice(episodeIndex, 0, { no: 0, panels: structuredClone(panels) });
  next.episodes.forEach((e, i) => { e.no = i + 1; });
  return next;
}

// episodeIndex 에피소드의 panelIndex 패널 앞에 패널들을 넣는다
export function insertPanels(sb: Storyboard, episodeIndex: number, panelIndex: number, panels: Panel[]): Storyboard {
  const next = structuredClone(sb);
  next.episodes[episodeIndex].panels.splice(panelIndex, 0, ...structuredClone(panels));
  return next;
}

// 기존 패널 id 와 겹치지 않는 새 id(new{k}p1)
export function newPanelId(sb: Storyboard): string {
  const ids = new Set(sb.episodes.flatMap((e) => e.panels.map((p) => p.id)));
  let k = 1;
  while (ids.has(`new${k}p1`)) k++;
  return `new${k}p1`;
}
