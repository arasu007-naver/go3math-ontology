/** 문서 전체를 개념 등록 본문으로 채우는 상한. 책 한 권 분량이 들어가지 않게 한다. */
export const CONCEPT_DRAFT_MAX_CHARS = 20_000;

/** Markdown 을 개념 등록 초안으로 나눈다. 첫 줄이 제목(#)이면 개념 제목으로 떼어 낸다. */
export function conceptDraftFromMd(md: string): { title: string; statement: string } {
  const text = md.replace(/\r\n?/g, "\n").trim();
  const heading = /^#{1,6}[ \t]+(.+?)(?:[ \t]+#+)?[ \t]*(?:\n|$)/.exec(text);
  if (!heading) return { title: "", statement: text };
  return { title: heading[1].replace(/\*\*|__/g, "").trim(), statement: text.slice(heading[0].length).trim() };
}
