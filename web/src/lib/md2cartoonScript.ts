import { buildComicPrompt, fileStem, type ComicKind } from "./comicPrompts.ts";
import type { TextModel, TextOutput } from "./c2w/types.ts";

// md2cartoon 카툰 스크립트 작성의 순수 부분(모델은 주입). 서버 서비스(md2cartoonService)가 모드·비용을 맡는다.
export const stripFence = (s: string): string => {
  const t = s.trim();
  const m = /^```(?:markdown|md)?[ \t]*\n([\s\S]*?)\n?```$/.exec(t);
  return m ? m[1].trim() : t;
};

export const mockScript = (fileName: string, md: string, title?: string) => `# ${title ?? `${fileStem(fileName)}-콘티`}\n\n[모킹 콘티]\n\n${md.slice(0, 200)}`;

export const SCRIPT_SYSTEM = "너는 만화 콘티 작가다. 결과 콘티 전체(Markdown)를 JSON의 script 문자열 하나에 담아라. 코드 블록으로 감싸지 마라.";
export const SCRIPT_SCHEMA = { type: "object", properties: { script: { type: "string" } }, required: ["script"] };
export const validateScript = (j: unknown): string | null =>
  j && typeof j === "object" && typeof (j as { script?: unknown }).script === "string" && (j as { script: string }).script.trim() ? null : "script 가 비어 있습니다.";

export async function callScriptWriter(writer: TextModel, input: { kind: ComicKind; fileName: string; md: string; title?: string }): Promise<{ script: string; out: TextOutput }> {
  const titleBlock = input.title ? `\n\n[카툰 제목: ${input.title}]\n출력 형식의 첫 줄 제목은 '# ${input.title}'로 쓰라.` : "";
  const user = `${buildComicPrompt(input.kind, input.fileName)}${titleBlock}\n\n[대상 소스: ${input.fileName}]\n${input.md}`;
  const out = await writer.generate({ stage: "script", system: SCRIPT_SYSTEM, user, schema: SCRIPT_SCHEMA, promptVersion: input.title ? "m2c-script-v2" : "m2c-script-v1" }, validateScript);
  if (out.error || !out.json) throw new Error(out.error ?? "모델 응답이 비었습니다.");
  return { script: stripFence((out.json as { script: string }).script), out };
}
