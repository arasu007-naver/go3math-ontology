// 원고 템플릿(순서·열거). 외부 의존 없는 순수 함수.
export type ManuscriptKind = "steps" | "list";

const HEAD = "[장소] 강의실\n[등장인물] 선생님(teacher), 서연(seoyeon, 학생), 민준(minjun, 학생)";

export function buildManuscript(kind: ManuscriptKind, concepts: { title: string; statement: string }[]): string {
  const steps = kind === "steps";
  const board = concepts.map((c, i) => (steps ? `${i + 1}단계: ${c.title}` : `- ${c.title}`));
  const talk = concepts.flatMap((c, i) => {
    const who = i % 2 === 0 ? "서연" : "민준";
    const q = steps ? `${who}: ${i + 1}단계 '${c.title}'은(는) 무엇인가요?` : `${who}: '${c.title}'은(는) 무엇인가요?`;
    return [q, `선생님: ${c.statement || "(개념 내용 없음)"}`];
  });
  return [`[템플릿] ${steps ? "순서" : "열거"}`, HEAD, "", "[칠판 내용]", ...board, "", "[진행]", ...talk].join("\n");
}
