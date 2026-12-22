// 서버 그림(sharp/librsvg)이 편집기 글꼴을 찾게 fontconfig 에 web/assets/c2w/fonts 를 등록한다.
// sharp 를 처음 쓰기 전에(raster.ts·editRaster.ts 맨 앞에서) 불러 FONTCONFIG_FILE 을 정한다. 시스템 글꼴(Noto 등)은 그대로 쓴다.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

export const FONT_DIR = process.env.C2W_FONT_DIR || path.resolve(process.cwd(), "assets/c2w/fonts");
const SYSTEM_CONFS = ["/etc/fonts/fonts.conf", "/opt/homebrew/etc/fonts/fonts.conf", "/usr/local/etc/fonts/fonts.conf"];

export function fontconfigXml(dir: string, systemConf: string | null = SYSTEM_CONFS.find((p) => fs.existsSync(p)) ?? null): string {
  const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
  return `<?xml version="1.0"?>\n<!DOCTYPE fontconfig SYSTEM "fonts.dtd">\n<fontconfig>\n${systemConf ? `  <include ignore_missing="yes">${esc(systemConf)}</include>\n` : ""}  <dir>${esc(dir)}</dir>\n  <cachedir>${esc(path.join(os.tmpdir(), "c2w-fontconfig-cache"))}</cachedir>\n</fontconfig>\n`;
}

// 이미 FONTCONFIG_FILE 을 정해 둔 배포 환경은 건드리지 않는다
if (!process.env.FONTCONFIG_FILE && fs.existsSync(FONT_DIR)) {
  try {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "c2w-fonts-"));
    const file = path.join(dir, "fonts.conf");
    fs.writeFileSync(file, fontconfigXml(FONT_DIR));
    process.env.FONTCONFIG_FILE = file;
  } catch {
    // 등록하지 못해도 기존 글꼴로 그린다
  }
}
