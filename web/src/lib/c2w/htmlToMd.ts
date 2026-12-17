import { toLatex } from "./latex.ts";

const decode = (s: string): string =>
  s.replace(/&nbsp;/g, " ").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, "&");

const stripTags = (s: string): string => s.replace(/<[^>]*>/g, "");

// 텍스트 부분의 수식을 Markdown LaTeX($...$)로 통일
function mathify(s: string): string {
  return s
    .replace(/\\\(([\s\S]*?)\\\)/g, (_, m: string) => `$${m}$`)
    .replace(/\\\[([\s\S]*?)\\\]/g, (_, m: string) => `$$${m}$$`)
    .replace(/`([^`]+)`/g, (whole, m: string) => {
      const r = toLatex(m);
      return r.converted ? `$${r.latex}$` : whole;
    });
}

function attr(tag: string, name: string): string | null {
  const m = new RegExp(`\\b${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, "i").exec(tag);
  return m ? (m[1] ?? m[2] ?? m[3] ?? "") : null;
}

function tableToMd(inner: string): string[] {
  const rows = [...inner.matchAll(/<tr\b[^>]*>([\s\S]*?)(?:<\/tr>|(?=<tr\b)|$)/gi)].map((r) =>
    [...r[1].matchAll(/<t[dh]\b[^>]*>([\s\S]*?)(?:<\/t[dh]>|(?=<t[dh]\b)|$)/gi)].map((c) =>
      mathify(decode(stripTags(c[1])).replace(/\s*[\r\n]+\s*/g, " ").trim()).replace(/\|/g, "\\|"),
    ),
  );
  const cols = Math.max(0, ...rows.map((r) => r.length));
  if (rows.length === 0 || cols === 0) return [];
  const line = (r: string[]) => `| ${Array.from({ length: cols }, (_, i) => r[i] ?? "").join(" | ")} |`;
  return [line(rows[0]), `| ${Array.from({ length: cols }, () => "---").join(" | ")} |`, ...rows.slice(1).map(line)];
}

type Kind = "text" | "image" | "list" | `table${number}`;

// 표·이미지는 줄 단위 자리표시자로 빼 두었다가 마지막에 되돌린다.
const TB = "";
const IM = "";
const END = "";

export function htmlToLatexMd(html: string): string {
  if (!html || html.trim() === "") return "";
  const tables: string[][] = [];
  const images: string[] = [];
  let s = html.replace(/<script\b[\s\S]*?<\/script>/gi, "").replace(/<style\b[\s\S]*?<\/style>/gi, "");
  s = s.replace(/<table\b[^>]*>([\s\S]*?)<\/table>/gi, (_, inner: string) => {
    tables.push(tableToMd(inner));
    return `\n${TB}${tables.length - 1}${END}\n`;
  });
  s = s.replace(/<img\b[^>]*>/gi, (tag) => {
    const src = attr(tag, "src");
    if (!src) return "";
    images.push(`![${decode(attr(tag, "alt") ?? "")}](${src})`);
    return `\n${IM}${images.length - 1}${END}\n`;
  });
  s = s.replace(/<(b|strong)\b[^>]*>([\s\S]*?)<\/\1\s*>/gi, (_, __, inner: string) => (stripTags(inner).trim() === "" ? "" : `**${inner.trim()}**`));
  s = s.replace(/<(i|em)\b[^>]*>([\s\S]*?)<\/\1\s*>/gi, (_, __, inner: string) => (stripTags(inner).trim() === "" ? "" : `*${inner.trim()}*`));
  s = s.replace(/<li\b[^>]*>/gi, "\n- ");
  s = s.replace(/<br\s*\/?>|<\/(p|div|li|h[1-6]|tr)\s*>/gi, "\n");
  s = decode(stripTags(s));

  const out: { kind: Kind; text: string }[] = [];
  for (const raw of s.split(/\r?\n/)) {
    const line = raw.trim().replace(/[ \t]+/g, " ");
    if (line === "") continue;
    const t = new RegExp(`^${TB}(\\d+)${END}$`).exec(line);
    const im = new RegExp(`^${IM}(\\d+)${END}$`).exec(line);
    if (t) for (const row of tables[Number(t[1])]) out.push({ kind: `table${Number(t[1])}`, text: row });
    else if (im) out.push({ kind: "image", text: images[Number(im[1])] });
    else out.push({ kind: line.startsWith("- ") ? "list" : "text", text: mathify(line) });
  }
  let res = "";
  out.forEach((l, i) => {
    if (i > 0) res += l.kind === out[i - 1].kind && l.kind !== "text" && l.kind !== "image" ? "\n" : "\n\n";
    res += l.text;
  });
  return res;
}

export function conceptsToMd(parts: { title: string; html: string }[]): string {
  return parts
    .map((p) => {
      const body = htmlToLatexMd(p.html);
      return body === "" ? `## ${p.title}` : `## ${p.title}\n\n${body}`;
    })
    .join("\n\n");
}
