import fs from "node:fs";
import path from "node:path";
import type { Bible } from "../bible.ts";

// 바이블 캐릭터의 referenceImage(web/ 기준 PNG 경로)를 읽어 runBible 의 opts.provided 로 넘긴다.
// 없는 파일은 넣지 않는다(runBible 이 그 시트를 "참조 이미지 없음" 실패로 남긴다).
export function loadProvidedImages(bible: Bible, baseDir: string = process.cwd()): Record<string, Uint8Array> {
  const out: Record<string, Uint8Array> = {};
  for (const c of bible.characters) {
    if (!c.referenceImage) continue;
    const file = path.resolve(baseDir, c.referenceImage);
    if (fs.existsSync(file)) out[c.referenceImage] = new Uint8Array(fs.readFileSync(file));
  }
  return out;
}
