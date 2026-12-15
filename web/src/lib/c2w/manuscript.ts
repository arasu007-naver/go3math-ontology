// 원고 템플릿(순서·열거). 외부 의존 없는 순수 함수.
export type ManuscriptKind = "steps" | "list";

const HEAD = "[장소] 강의실\n[등장인물] 선생님(teacher), 서연(seoyeon, 학생), 민준(minjun, 학생)";

// 개념 내용의 '*' 보충 문장: '*' 부터 줄 끝까지를 (narration: '*' 를 뺀 문장)으로(원고 파서가 내레이션으로 읽는다)
export const starToNarration = (text: string): string => text.replace(/\*\s*([^\n]*)/g, (_, s: string) => (s.trim() ? `(narration: ${s.trim()})` : ""));

export function buildManuscript(kind: ManuscriptKind, concepts: { title: string; statement: string }[]): string {
  const steps = kind === "steps";
  const board = concepts.map((c, i) => (steps ? `${i + 1}단계: ${c.title}` : `- ${c.title}`));
  const talk = concepts.flatMap((c, i) => {
    const who = i % 2 === 0 ? "서연" : "민준";
    const q = steps ? `${who}: ${i + 1}단계 '${c.title}'에서는 구체적으로 무엇을 하나요?` : `${who}: '${c.title}'은(는) 무엇인가요?`;
    return [q, `선생님: ${starToNarration(c.statement) || "(개념 내용 없음)"}`];
  });
  // 순서: 처음 겪는 상황에 당황 → 대제목의 해결책 질문 → 1~N단계 판서 → 단계별 세부 질문 → 정리
  const open = steps
    ? [
        "서연: (처음 보는 상황에 당황하며) 이런 건 처음인데… 어디서부터 해야 하지?",
        "민준: 선생님, 이럴 때는 어떻게 해야 하나요?",
        `선생님: (칠판에 1단계부터 ${concepts.length}단계까지 판서한다) 이 순서대로 하면 돼.`,
      ]
    : ["선생님: (칠판에 항목을 모두 판서한다)"];
  const close = steps ? [`선생님: (칠판을 가리키며) 정리하면, ${concepts.map((c) => c.title).join(" → ")}. 이 순서만 기억하면 돼.`] : [];
  const title = `[대제목] ${concepts[0]?.title ?? ""}`.trimEnd(); // 선택한 개념 중 첫 번째 개념의 제목. [칠판 내용] 바로 윗줄
  return [steps ? "[템플릿] 순서" : "[템플릿] 열거", HEAD, "", title, "[칠판 내용]", ...board, "", "[진행]", ...open, ...talk, ...close].join("\n");
}
