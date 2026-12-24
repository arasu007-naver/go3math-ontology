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

const MD_IMG_RE = /(!\[[^\]\n]*\]\(\s*)(<[^>\n]*>|[^\s)]*)(\s+(?:"[^"\n]*"|'[^'\n]*'))?(\s*\))/g;
const HTML_IMG_RE = /(<img\b[^>]*?\ssrc\s*=\s*)(?:"([^"]*)"|'([^']*)')/gi;

/** url 이 bases(끝 슬래시 없는 public base) 중 하나 아래에 있으면 true (origin 대소문자 무시) */
export function isQoollaStorageUrl(url: string, bases: string[]): boolean {
  let u: URL;
  try {
    u = new URL(url.trim());
  } catch {
    return false;
  }
  if (u.protocol !== "http:" && u.protocol !== "https:") return false;
  for (const b of bases) {
    let bu: URL;
    try {
      bu = new URL(b.replace(/\/+$/, ""));
    } catch {
      continue;
    }
    if (u.origin.toLowerCase() !== bu.origin.toLowerCase()) continue;
    const bp = bu.pathname.replace(/\/+$/, "");
    if (u.pathname.startsWith(`${bp}/`)) return true;
  }
  return false;
}

export type ImageTarget = { dest: string; url: string };

/** 옮길 대상 이미지 참조(원래 dest 와 절대 URL)를 문서 순서대로 모두 뽑는다(중복 포함). */
export function collectImageTargets(markdown: string, opts: { bases: string[]; sourceUrl?: string }): ImageTarget[] {
  const found: { idx: number; dest: string }[] = [];
  for (const m of markdown.matchAll(MD_IMG_RE)) {
    const d = m[2];
    found.push({ idx: m.index ?? 0, dest: d.startsWith("<") && d.endsWith(">") ? d.slice(1, -1) : d });
  }
  for (const m of markdown.matchAll(HTML_IMG_RE)) found.push({ idx: m.index ?? 0, dest: m[2] ?? m[3] ?? "" });
  found.sort((a, b) => a.idx - b.idx);
  const out: ImageTarget[] = [];
  for (const { dest } of found) {
    const d = dest.trim();
    if (d === "" || /^data:/i.test(d) || isQoollaStorageUrl(d, opts.bases)) continue;
    if (/^https?:\/\//i.test(d)) {
      out.push({ dest: d, url: d });
      continue;
    }
    if (/^[a-z][a-z0-9+.-]*:/i.test(d) || !opts.sourceUrl) continue;
    try {
      const abs = new URL(d, opts.sourceUrl);
      if ((abs.protocol === "http:" || abs.protocol === "https:") && !isQoollaStorageUrl(abs.href, opts.bases)) {
        out.push({ dest: d, url: abs.href });
      }
    } catch {
      /* 무시 */
    }
  }
  return out;
}

/** 옮길 대상 절대 URL 목록(문서 순서, 중복 없음) */
export function collectImageRefs(markdown: string, opts: { bases: string[]; sourceUrl?: string }): string[] {
  return [...new Set(collectImageTargets(markdown, opts).map((t) => t.url))];
}

/** 이미지 참조의 dest 만 map(원래 dest → 새 URL) 으로 치환한다. */
export function rewriteImageRefs(markdown: string, map: Record<string, string> | Map<string, string>): string {
  const get = (d: string): string | undefined => {
    const k = d.trim();
    return map instanceof Map ? map.get(k) : Object.prototype.hasOwnProperty.call(map, k) ? map[k] : undefined;
  };
  return markdown
    .replace(MD_IMG_RE, (_m, pre: string, dest: string, title: string | undefined, post: string) => {
      const wrapped = dest.startsWith("<") && dest.endsWith(">");
      const inner = wrapped ? dest.slice(1, -1) : dest;
      const n = get(inner);
      if (n === undefined) return _m;
      return pre + (wrapped ? `<${n}>` : n) + (title ?? "") + post;
    })
    .replace(HTML_IMG_RE, (m, pre: string, dq: string | undefined, sq: string | undefined) => {
      const n = get(dq ?? sq ?? "");
      if (n === undefined) return m;
      return dq !== undefined ? `${pre}"${n}"` : `${pre}'${n}'`;
    });
}

/** 저장되는 MD 키에서 접두사와 .md 를 뗀 이름 */
export function directMdStemOf(fileName: string): string {
  return directMdKeyOf(fileName).slice(DIRECT_MD_PREFIX.length).replace(/\.md$/i, "");
}

export function directMdImageKeyOf(fileName: string, imageName: string): string {
  return `${DIRECT_MD_PREFIX}${directMdStemOf(fileName)}/${imageName}`;
}

const MIME_EXT: Record<string, string> = { "image/png": "png", "image/jpeg": "jpg", "image/gif": "gif", "image/webp": "webp" };

/** 원본 URL 과 MIME 으로 이미지 파일명을 정한다. */
export function imageFileNameFromUrl(url: string, mime: string): string {
  let last = "";
  try {
    last = new URL(url).pathname.split("/").pop() ?? "";
  } catch {
    last = (url.split(/[?#]/)[0] ?? "").split("/").pop() ?? "";
  }
  try {
    last = decodeURIComponent(last);
  } catch {
    /* 원문 사용 */
  }
  let name = last.normalize("NFC").replace(/[/\\]/g, "").replace(/[\u0000-\u001f\u007f]/g, "").trim();
  if (name === "" || name === "." || name === "..") name = "image";
  const ext = MIME_EXT[mime.toLowerCase()] ?? "png";
  const m = /\.([A-Za-z0-9]+)$/.exec(name);
  const cur = m ? m[1].toLowerCase() : "";
  const ok = cur === ext || (ext === "jpg" && cur === "jpeg");
  return ok ? name : `${name}.${ext}`;
}

/** used 에 이미 있는 이름이면 확장자 앞에 -2, -3… 을 붙인다. (used 에 추가하지는 않는다) */
export function uniqueImageFileName(name: string, used: Iterable<string>): string {
  const set = used instanceof Set ? used : new Set(used);
  if (!set.has(name)) return name;
  const dot = name.lastIndexOf(".");
  const base = dot > 0 ? name.slice(0, dot) : name;
  const ext = dot > 0 ? name.slice(dot) : "";
  for (let i = 2; ; i++) {
    const c = `${base}-${i}${ext}`;
    if (!set.has(c)) return c;
  }
}

export type MigrateImagesDeps = {
  fetchImage: (url: string) => Promise<{ bytes: Uint8Array; mime: string } | { error: string }>;
  putImage: (key: string, bytes: Uint8Array, mime: string) => Promise<unknown>;
  urlOf: (key: string) => string;
  bases: string[];
  concurrency?: number;
  max?: number;
};

export async function migrateImagesCore(
  args: { fileName: string; content: string; sourceUrl?: string },
  deps: MigrateImagesDeps,
) {
  const { fileName, content, sourceUrl } = args;
  const opts = { bases: deps.bases, sourceUrl };
  const urls = collectImageRefs(content, opts);
  const failed: { url: string; error: string }[] = [];
  if (urls.length === 0) return { content, images: { total: 0, migrated: 0, failed } };
  const max = deps.max ?? 200;
  const targets = urls.slice(0, max);
  for (const u of urls.slice(max)) failed.push({ url: u, error: "limit" });

  const fetched = new Map<string, { bytes: Uint8Array; mime: string }>();
  const errors = new Map<string, string>();
  let next = 0;
  const worker = async () => {
    while (next < targets.length) {
      const url = targets[next++];
      try {
        const r = await deps.fetchImage(url);
        if ("error" in r) errors.set(url, r.error);
        else fetched.set(url, r);
      } catch (e) {
        errors.set(url, e instanceof Error ? e.message : "fetch failed");
      }
    }
  };
  await Promise.all(Array.from({ length: Math.min(deps.concurrency ?? 4, targets.length) }, worker));

  // 이름은 내려받기 완료 순서와 무관하게 문서 순서로 배정한다.
  const used = new Set<string>();
  const newUrls = new Map<string, string>();
  for (const url of targets) {
    const r = fetched.get(url);
    if (!r) {
      failed.push({ url, error: errors.get(url) ?? "fetch failed" });
      continue;
    }
    const name = uniqueImageFileName(imageFileNameFromUrl(url, r.mime), used);
    used.add(name);
    const key = directMdImageKeyOf(fileName, name);
    try {
      await deps.putImage(key, r.bytes, r.mime);
      newUrls.set(url, deps.urlOf(key));
    } catch (e) {
      failed.push({ url, error: e instanceof Error ? e.message : "save failed" });
    }
  }
  const map = new Map<string, string>();
  for (const t of collectImageTargets(content, opts)) {
    const n = newUrls.get(t.url);
    if (n) map.set(t.dest, n);
  }
  failed.sort((a, b) => urls.indexOf(a.url) - urls.indexOf(b.url));
  return { content: rewriteImageRefs(content, map), images: { total: urls.length, migrated: newUrls.size, failed } };
}

/**
 * Mathpix OCR 마크다운의 블록 수식 깨짐을 렌더링 전에 정규화한다.
 * - 펜스 코드 블록 밖의 4칸 이상 들여쓰기(리스트 제외)가 코드 블록으로 오인되는 것을 방지한다.
 * - `(2) $$` 처럼 같은 줄 앞/뒤 텍스트와 붙은 블록 수식 구분자 `$$` 를 단독 줄로 분리한다.
 * - `lineMap[newLine1Based] = origLine1Based` 를 반환해 원문 라인 번호 표시를 유지한다.
 */
export function normalizeMathForRender(text: string): { text: string; lineMap: number[] } {
  const srcLines = text.split("\n");
  const out: string[] = [];
  const lineMap: number[] = [0]; // 1-indexed
  let fenceChar = "";
  let fenceLen = 0;
  let inMath = false;

  const emit = (line: string, origLine: number) => {
    out.push(line);
    lineMap.push(origLine);
  };

  for (let i = 0; i < srcLines.length; i++) {
    const origLine = i + 1;
    let line = srcLines[i];

    // 펜스 코드 블록 처리
    const fenceMatch = /^ {0,3}(`{3,}|~{3,})/.exec(line);
    if (fenceChar) {
      emit(line, origLine);
      if (fenceMatch && fenceMatch[1][0] === fenceChar && fenceMatch[1].length >= fenceLen) {
        fenceChar = "";
        fenceLen = 0;
      }
      continue;
    }
    if (!inMath && fenceMatch) {
      fenceChar = fenceMatch[1][0];
      fenceLen = fenceMatch[1].length;
      emit(line, origLine);
      continue;
    }

    if (inMath) {
      const ddIdx = line.indexOf("$$");
      if (ddIdx === -1) {
        emit(line, origLine);
        continue;
      }
      const before = line.slice(0, ddIdx).trimEnd();
      const after = line.slice(ddIdx + 2).trimStart();
      if (before.trim() !== "") emit(before, origLine);
      emit("$$", origLine);
      if (after !== "") emit(after, origLine);
      inMath = false;
      continue;
    }

    // 펜스·수식 밖: 중첩 리스트가 아닌 4칸 이상 들여쓰기 제거 (CommonMark 코드 블록 오인 방지)
    if (/^ {4,}(?![-*+]\s|\d+\.\s)/.test(line)) {
      line = line.replace(/^ +/, "");
    }

    const ddCount = line.split("$$").length - 1;
    if (ddCount % 2 === 1) {
      // 블록 수식 시작(또는 홀수 개 $$): 마지막 $$ 를 블록 여는 구분자로 분리
      const ddIdx = line.lastIndexOf("$$");
      const before = line.slice(0, ddIdx).trimEnd();
      const after = line.slice(ddIdx + 2).trimStart();
      if (before.trim() !== "") emit(before, origLine);
      emit("$$", origLine);
      if (after !== "") emit(after, origLine);
      inMath = true;
      continue;
    }

    emit(line, origLine);
  }

  return { text: out.join("\n"), lineMap };
}
