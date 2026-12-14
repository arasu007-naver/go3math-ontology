// 원고 템플릿별 beat 구성(default·순서·열거). 외부 의존 없는 순수 함수.
import { BEATS, LIST_BEATS, STEP_BEATS, type BeatKind } from "./types.ts";

export type Template = "default" | "steps" | "list";
export interface BeatSpec {
  template: Template;
  beats: readonly BeatKind[];
  count: number; // 원고에서 센 단계·항목 수. 0 이면 개수 검사를 하지 않는다
}

export const DEFAULT_SPEC: BeatSpec = { template: "default", beats: BEATS, count: 0 };

// beat 마다 한 줄 목적(지시문에 넣는다)
export const BEAT_GUIDE: Record<BeatKind, string> = {
  hook: "개념이 왜 필요한지 궁금하게 만드는 도입 장면",
  intuition: "그림·비유로 감을 잡는 장면",
  definition: "정확한 정의와 식",
  example: "정의를 적용한 예제 풀이",
  misconception: "흔한 오해(wrong)와 바로잡은 이해(right)",
  summary_quiz: "요약과 확인 문제(items: q·a)",
  overview: "전체 흐름(모든 단계·항목)을 칠판에 한 번에 보여 주는 장면",
  step: "한 단계를 다룬다: 무엇을 하는지, 왜 하는지, 짧은 적용 장면. index 는 단계 번호, title 은 단계 이름",
  item: "한 항목을 다룬다: 무엇인지, 언제 쓰는지, 짧은 적용 장면. index 는 항목 번호, title 은 항목 이름",
  recap: "전체 흐름을 다시 짚는 마무리",
};

const HEADER = /^\[템플릿\]\s*(순서|열거)\s*$/;

export function detectTemplate(manuscript?: string | null): Template {
  const first = manuscript?.split("\n").find((l) => l.trim() !== "")?.trim();
  const m = first ? HEADER.exec(first) : null;
  return m ? (m[1] === "순서" ? "steps" : "list") : "default";
}

export function countUnits(manuscript: string, t: Template): number {
  const lines = manuscript.split("\n");
  if (t === "steps") {
    const nums = new Set<number>();
    for (const l of lines) {
      const m = /^\s*(\d+)\s*단계\s*[:：.]/.exec(l);
      if (m) nums.add(Number(m[1]));
    }
    return nums.size;
  }
  if (t === "list") {
    // [칠판 내용] 다음 줄부터 다음 [머리줄] 전까지. 맨 앞 빈 줄은 건너뛰고, 항목이 나온 뒤 빈 줄에서 멈춘다
    const start = lines.findIndex((l) => l.trim() === "[칠판 내용]");
    if (start < 0) return 0;
    let n = 0;
    for (const l of lines.slice(start + 1)) {
      if (l.trim().startsWith("[")) break;
      if (l.trim() === "") {
        if (n) break;
        continue;
      }
      if (/^\s*(?:[-•*]|\d+[.)])\s+/.test(l)) n++;
    }
    return n;
  }
  return 0;
}

export function beatSpec(manuscript?: string | null): BeatSpec {
  const template = detectTemplate(manuscript);
  if (template === "default") return DEFAULT_SPEC;
  return { template, beats: template === "steps" ? STEP_BEATS : LIST_BEATS, count: countUnits(manuscript ?? "", template) };
}
