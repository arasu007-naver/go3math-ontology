// 원고 템플릿(순서·열거). 외부 의존 없는 순수 함수.
import { imageMatches } from "./beats.ts";
import { clean } from "../i2c/clean.ts";

export type ManuscriptKind = "steps" | "list";

const HEAD = "[장소] 강의실\n[등장인물] 선생님(teacher), 서연(seoyeon, 학생), 민준(minjun, 학생)";

// 개념 내용의 '*' 보충 문장: '*' 부터 줄 끝까지를 (narration: '*' 를 뺀 문장)으로(원고 파서가 내레이션으로 읽는다)
export const starToNarration = (text: string): string => text.replace(/\*\s*([^\n]*)/g, (_, s: string) => (s.trim() ? `(narration: ${s.trim()})` : ""));

export type StatementPart = { kind: "text"; text: string } | { kind: "image"; src: string; alt: string };

// 본문 HTML 을 <img> 위치로 나눈다. http(s) 절대 src 이미지만 image 조각, 글 조각은 평문(clean)
export function statementParts(html: string): StatementPart[] {
  const out: StatementPart[] = [];
  let at = 0;
  const text = (h: string) => {
    const t = clean(h);
    if (t) out.push({ kind: "text", text: t });
  };
  for (const { start, end, img } of imageMatches(html)) {
    if (!/^<img/i.test(html.slice(start, start + 4))) continue; // md 이미지는 본문 HTML 이 아니다
    text(html.slice(at, start));
    at = end;
    if (/^https?:\/\//i.test(img.src)) out.push({ kind: "image", src: img.src, alt: img.alt });
  }
  text(html.slice(at));
  return out;
}

const esc = (v: string) => v.replace(/&/g, "&amp;").replace(/"/g, "&quot;");

// 묶음 본문(statement)이 비면(묶음이 아직 없는 개념) 개념 원본 HTML 의 글을 쓴다
const bodyText = (c: { statement: string; statementHtml?: string }): string => c.statement || clean(c.statementHtml ?? "");

function statementLines(c: { statement: string; statementHtml?: string }): string[] {
  const parts = c.statementHtml ? statementParts(c.statementHtml) : [];
  if (!parts.some((p) => p.kind === "image")) return [`선생님: ${starToNarration(bodyText(c)) || "(개념 내용 없음)"}`];
  const lines = parts.map((p) => (p.kind === "text" ? `선생님: ${starToNarration(p.text)}` : `<img src="${esc(p.src)}" alt="${esc(p.alt)}">`));
  return parts.some((p) => p.kind === "text") ? lines : ["선생님: (개념 내용 없음)", ...lines];
}

export function buildManuscript(kind: ManuscriptKind, concepts: { title: string; statement: string; statementHtml?: string }[]): string {
  const steps = kind === "steps";
  const board = concepts.map((c, i) => (steps ? `${i + 1}단계: ${c.title}` : `- ${c.title}`));
  const talk = concepts.flatMap((c, i) => {
    const who = i % 2 === 0 ? "서연" : "민준";
    const q = steps ? `${who}: ${i + 1}단계 '${c.title}'에서는 구체적으로 무엇을 하나요?` : `${who}: '${c.title}'은(는) 무엇인가요?`;
    return [q, ...statementLines(c)];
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

// '원고 작성' 버튼: 제목/내용 원고(템플릿 머리줄 없음 → 모델 작성 경로). 이미지는 원래 위치의 <img> 줄
export function buildDraft(c: { title: string; statement: string; statementHtml?: string }): string {
  const parts = c.statementHtml ? statementParts(c.statementHtml) : [];
  const body: string[] = parts.some((p) => p.kind === "image")
    ? parts.map((p) => (p.kind === "text" ? p.text : `<img src="${esc(p.src)}" alt="${esc(p.alt)}">`))
    : bodyText(c) ? [bodyText(c)] : [];
  return [`제목: ${c.title}`, `내용: ${body[0] ?? ""}`.trimEnd(), ...body.slice(1)].join("\n");
}
