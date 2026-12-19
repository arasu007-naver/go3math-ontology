export const MD_VIEWER_PAGE_SIZE = 24;

export function isAllowedMdKey(key: string, prefix: string): boolean {
  return (
    key.startsWith(prefix) &&
    key.toLowerCase().endsWith(".md") &&
    !key.includes("\\") &&
    !key.split("/").includes("..")
  );
}

export function paginateMdKeys(keys: string[], prefix: string, page: number, pageSize = MD_VIEWER_PAGE_SIZE) {
  const nfcPrefix = prefix.normalize("NFC");
  const set = new Set<string>();
  for (const k of keys) {
    if (!(k.startsWith(prefix) && k.toLowerCase().endsWith(".md"))) continue;
    set.add(k.normalize("NFC"));
  }
  const sorted = [...set].filter((k) => k.startsWith(nfcPrefix)).sort((a, b) => a.localeCompare(b, "ko"));
  const total = sorted.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  let p = Number.isInteger(page) && page >= 1 ? page : 1;
  if (p > totalPages) p = totalPages;
  const items = sorted
    .slice((p - 1) * pageSize, p * pageSize)
    .map((key) => ({ key, name: key.slice(nfcPrefix.length) }));
  return { page: p, pageSize, total, totalPages, items };
}

export function sliceLines(text: string, a: number, b: number): string {
  const lines = text.split("\n");
  const lo = Math.max(1, Math.min(a, b));
  const hi = Math.min(lines.length, Math.max(a, b));
  return lines.slice(lo - 1, hi).join("\n");
}

export function lineStartOffset(text: string, line: number): number {
  let offset = 0;
  const lines = text.split("\n");
  const target = Math.min(Math.max(1, line), lines.length);
  for (let i = 0; i < target - 1; i++) offset += lines[i].length + 1;
  return offset;
}

export const MD_CHUNK_TARGET_LINES = 80;
export type MdChunk = { startLine: number; endLine: number; text: string };

export function splitMdChunks(text: string, targetLines = MD_CHUNK_TARGET_LINES): MdChunk[] {
  if (text.trim() === "") return [];
  const lines = text.split("\n");
  const chunks: MdChunk[] = [];
  let chunkStart = 0; // 0-기반 인덱스
  let fenceChar = "";
  let fenceLen = 0;
  let math = false;
  const push = (from: number, to: number) => {
    chunks.push({ startLine: from + 1, endLine: to, text: lines.slice(from, to).join("\n") });
  };
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    // 들어설 때 상태가 닫혀 있는지 검사
    if (
      i > chunkStart &&
      !fenceChar &&
      !math &&
      line.trim() !== "" &&
      lines[i - 1].trim() === "" &&
      line[0] !== " " &&
      line[0] !== "\t" &&
      i - chunkStart >= targetLines
    ) {
      push(chunkStart, i);
      chunkStart = i;
    }
    // 상태 갱신
    const m = /^ {0,3}(`{3,}|~{3,})/.exec(line);
    if (fenceChar) {
      if (m && m[1][0] === fenceChar && m[1].length >= fenceLen) {
        fenceChar = "";
        fenceLen = 0;
      }
    } else if (m) {
      fenceChar = m[1][0];
      fenceLen = m[1].length;
    } else {
      const count = line.split("$$").length - 1;
      if (count % 2 === 1) math = !math;
    }
  }
  push(chunkStart, lines.length);
  return chunks;
}

/** md key 의 라인 TOC 파일 key (admin-web miner 규칙: .md → .toc.json) */
export function tocKeyOf(mdKey: string): string {
  return mdKey.replace(/\.md$/i, ".toc.json");
}

export function imageLinkFileName(dest: string): string {
  if (/^data:/i.test(dest)) return dest;
  const name = (dest.split(/[?#]/)[0] ?? "").split(/[\\/]/).pop() ?? "";
  return name === "" ? dest : name;
}

/** 이미지 링크(마크다운 인라인 이미지, HTML img src)의 경로를 떼고 파일명만 남긴다. */
export function stripImageLinkPaths(markdown: string): string {
  return markdown
    .replace(
      /(!\[[^\]\n]*\]\(\s*)(<[^>\n]*>|[^\s)]*)(\s+(?:"[^"\n]*"|'[^'\n]*'))?(\s*\))/g,
      (_m, pre: string, dest: string, title: string | undefined, post: string) => {
        const wrapped = dest.startsWith("<") && dest.endsWith(">");
        const inner = wrapped ? dest.slice(1, -1) : dest;
        const out = imageLinkFileName(inner);
        return pre + (wrapped ? `<${out}>` : out) + (title ?? "") + post;
      },
    )
    .replace(
      /(<img\b[^>]*?\ssrc\s*=\s*)(?:"([^"]*)"|'([^']*)')/gi,
      (_m, pre: string, dq: string | undefined, sq: string | undefined) =>
        dq !== undefined ? `${pre}"${imageLinkFileName(dq)}"` : `${pre}'${imageLinkFileName(sq ?? "")}'`,
    );
}

/** 마크다운/HTML 이미지 링크 중 http(s) 절대 URL을 문서 순서대로, 중복 없이 뽑는다. */
export function extractRemoteImageUrls(markdown: string): string[] {
  const found: { idx: number; dest: string }[] = [];
  const md = /(!\[[^\]\n]*\]\(\s*)(<[^>\n]*>|[^\s)]*)(\s+(?:"[^"\n]*"|'[^'\n]*'))?(\s*\))/g;
  for (const m of markdown.matchAll(md)) {
    const d = m[2];
    found.push({ idx: m.index ?? 0, dest: d.startsWith("<") && d.endsWith(">") ? d.slice(1, -1) : d });
  }
  const img = /(<img\b[^>]*?\ssrc\s*=\s*)(?:"([^"]*)"|'([^']*)')/gi;
  for (const m of markdown.matchAll(img)) found.push({ idx: m.index ?? 0, dest: m[2] ?? m[3] ?? "" });
  found.sort((a, b) => a.idx - b.idx);
  const out: string[] = [];
  for (const { dest } of found) {
    const d = dest.trim();
    if (!/^https?:\/\//i.test(d) || imageLinkFileName(d) === d || out.includes(d)) continue;
    out.push(d);
  }
  return out;
}

export const DIRECT_MD_PREFIX = "direct-md-files/";
export const DIRECT_MD_PAGE_SIZE = 6;

export function directMdKeyOf(fileName: string): string {
  let name = fileName.normalize("NFC");
  name = name.slice(Math.max(name.lastIndexOf("/"), name.lastIndexOf("\\")) + 1);
  name = name.replace(/[\u0000-\u001f\u007f]/g, "").trim();
  if (name === "" || name === "." || name === "..") name = "untitled.md";
  if (!name.toLowerCase().endsWith(".md")) name += ".md";
  return DIRECT_MD_PREFIX + name;
}

// 직접 로드 파일 이름 정규화: basename 만 남기고 .md 로 맞춘다. 허용되지 않으면 null
export function normalizeDirectMdFileName(fileName: string): string | null {
  const name = fileName.normalize("NFC").trim();
  const base = name.slice(Math.max(name.lastIndexOf("/"), name.lastIndexOf("\\")) + 1);
  if (base === "" || base.startsWith(".") || /[/\\\0]/.test(base)) return null;
  if (base.toLowerCase().endsWith(".md")) return base;
  const dot = base.lastIndexOf(".");
  return (dot > 0 ? base.slice(0, dot) : base) + ".md";
}

export type DirectMdObject = { key: string; lastModified: string; size: number };

export function paginateDirectMdObjects(objects: DirectMdObject[], page: number, pageSize = DIRECT_MD_PAGE_SIZE) {
  const prefix = DIRECT_MD_PREFIX.normalize("NFC");
  const byKey = new Map<string, DirectMdObject>();
  for (const o of objects) {
    const key = o.key.normalize("NFC");
    if (!(key.startsWith(prefix) && key.toLowerCase().endsWith(".md"))) continue;
    const prev = byKey.get(key);
    if (!prev || o.lastModified > prev.lastModified) byKey.set(key, { ...o, key });
  }
  const sorted = [...byKey.values()].sort((a, b) =>
    a.lastModified === b.lastModified ? a.key.localeCompare(b.key, "ko") : a.lastModified < b.lastModified ? 1 : -1,
  );
  const total = sorted.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  let p = Number.isInteger(page) && page >= 1 ? page : 1;
  if (p > totalPages) p = totalPages;
  const entries = sorted.slice((p - 1) * pageSize, p * pageSize).map((o) => ({
    key: o.key,
    name: o.key.slice(prefix.length),
    updated_at: o.lastModified,
    size_bytes: o.size,
  }));
  return { page: p, page_size: pageSize, total, total_pages: totalPages, entries };
}
