// 수학독본_통합본.md 전체(개념 686 + 예제 2,314 + 문제 1,675 = 4,675건)를
// 파싱 → MathJaxWrapper 호환 HTML + MathJax LaTeX 변환 → @mathjax/src 순차 100% 검증 후
// 검증된 JSON 으로 저장한다.
// 실행: cd web && node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON --experimental-strip-types scripts/convert-verify-suhak-dokbon.ts
import fs from "node:fs";
import path from "node:path";
import {
  parseSuhakDokbonMarkdown,
  suhakDokbonMdToMathJaxHtml,
  validateSuhakDokbonHtml,
} from "../src/lib/suhakDokbonHtml.ts";

const DEFAULT_INPUT = "/Users/jaesung/QoollaWorkspace/go3math-ontology/output/suhak-dokbon/수학독본_통합본.md";
const DEFAULT_OUTPUT =
  "/Users/jaesung/.gemini/antigravity/brain/4a616a8b-ac55-4635-ad15-3574391b1e3e/scratch/suhak_dokbon_verified_html.json";

type FailureRecord = {
  id: string;
  field: string;
  line: number;
  kind: string;
  message: string;
  snippet: string;
};

async function main() {
  const inputPath = process.argv[2] || DEFAULT_INPUT;
  const outputPath = process.argv[3] || DEFAULT_OUTPUT;

  const t0 = Date.now();
  const raw = fs.readFileSync(inputPath, "utf8");
  const parsed = parseSuhakDokbonMarkdown(raw);

  console.log(
    `[parse] chapters=${parsed.chapters.length}, concepts=${parsed.concepts.length}, examples=${parsed.examples.length}, problems=${parsed.problems.length} (total=${parsed.concepts.length + parsed.examples.length + parsed.problems.length})`
  );

  const failures: FailureRecord[] = [];
  let totalSnippets = 0;
  let totalMathNodes = 0;

  async function convertField(
    id: string,
    field: string,
    md: string | null,
    line: number,
    inline = false
  ): Promise<string> {
    if (!md || !md.trim()) return "";
    const html = suhakDokbonMdToMathJaxHtml(md, inline);
    totalSnippets++;
    const res = await validateSuhakDokbonHtml(html);
    totalMathNodes += res.mathCount;
    if (!res.ok) {
      for (const e of res.errors) {
        failures.push({
          id,
          field,
          line,
          kind: e.kind,
          message: e.message,
          snippet: e.snippet,
        });
      }
    }
    return html;
  }

  const verifiedConcepts = [];
  for (const c of parsed.concepts) {
    const titleHtml = await convertField(c.id, "title", c.title, c.startLine, true);
    const bodyHtml = await convertField(c.id, "body", c.bodyMd, c.startLine, false);
    verifiedConcepts.push({
      id: c.id,
      chapterNum: c.chapterNum,
      chapterTitle: c.chapterTitle,
      indexInChapter: c.indexInChapter,
      title: c.title,
      titleHtml,
      parentSectionTitle: c.parentSectionTitle,
      bodyMd: c.bodyMd,
      bodyHtml,
      startLine: c.startLine,
      endLine: c.endLine,
    });
  }
  console.log(
    `[concepts] ${verifiedConcepts.length} done (${Date.now() - t0}ms, failures=${failures.length})`
  );

  const verifiedExamples = [];
  for (const ex of parsed.examples) {
    const titleHtml = await convertField(ex.id, "title", ex.title, ex.startLine, true);
    const problemHtml = await convertField(ex.id, "problem", ex.problemMd, ex.startLine, false);
    const solutionHtml = await convertField(ex.id, "solution", ex.solutionMd, ex.startLine, false);
    verifiedExamples.push({
      id: ex.id,
      chapterNum: ex.chapterNum,
      chapterTitle: ex.chapterTitle,
      indexInChapter: ex.indexInChapter,
      title: ex.title,
      titleHtml,
      sourceTag: ex.sourceTag,
      solutionKind: ex.solutionKind,
      problemMd: ex.problemMd,
      problemHtml,
      solutionMd: ex.solutionMd,
      solutionHtml,
      startLine: ex.startLine,
      endLine: ex.endLine,
    });
  }
  console.log(
    `[examples] ${verifiedExamples.length} done (${Date.now() - t0}ms, failures=${failures.length})`
  );

  const verifiedProblems = [];
  for (const p of parsed.problems) {
    const titleHtml = await convertField(p.id, "title", p.title, p.startLine, true);
    const problemHtml = await convertField(p.id, "problem", p.problemMd, p.startLine, false);
    const techniqueHtml = p.techniqueMd
      ? await convertField(p.id, "technique", p.techniqueMd, p.startLine, false)
      : null;
    const solutionHtml = await convertField(p.id, "solution", p.solutionMd, p.startLine, false);
    verifiedProblems.push({
      id: p.id,
      chapterNum: p.chapterNum,
      chapterTitle: p.chapterTitle,
      indexInChapter: p.indexInChapter,
      title: p.title,
      titleHtml,
      containerTitle: p.containerTitle,
      sourceTag: p.sourceTag,
      problemMd: p.problemMd,
      problemHtml,
      techniqueMd: p.techniqueMd,
      techniqueHtml,
      solutionMd: p.solutionMd,
      solutionHtml,
      startLine: p.startLine,
      endLine: p.endLine,
    });
  }
  console.log(
    `[problems] ${verifiedProblems.length} done (${Date.now() - t0}ms, failures=${failures.length})`
  );

  const elapsedMs = Date.now() - t0;
  console.log(
    `[summary] snippets=${totalSnippets}, mathNodes=${totalMathNodes}, failures=${failures.length}, elapsed=${elapsedMs}ms`
  );

  if (failures.length > 0) {
    const byKind = new Map<string, number>();
    const byMsg = new Map<string, number>();
    for (const f of failures) {
      byKind.set(f.kind, (byKind.get(f.kind) ?? 0) + 1);
      byMsg.set(`${f.kind}: ${f.message}`, (byMsg.get(`${f.kind}: ${f.message}`) ?? 0) + 1);
    }
    console.log("\n[failure breakdown by kind]", Object.fromEntries(byKind));
    console.log("\n[top failure messages]");
    for (const [k, v] of [...byMsg.entries()].sort((a, b) => b[1] - a[1]).slice(0, 25)) {
      console.log(`  ${v}x  ${k}`);
    }
    console.log("\n[first 30 failure samples]");
    for (const f of failures.slice(0, 30)) {
      console.log(`  ${f.id}.${f.field} (L${f.line}) [${f.kind}] ${f.message} :: ${f.snippet}`);
    }
    process.exitCode = 1;
    return;
  }

  fs.mkdirSync(path.dirname(outputPath), { recursive: true });
  fs.writeFileSync(
    outputPath,
    JSON.stringify({
      generatedAt: new Date().toISOString(),
      sourceFile: inputPath,
      stats: {
        chapters: parsed.chapters.length,
        concepts: verifiedConcepts.length,
        examples: verifiedExamples.length,
        problems: verifiedProblems.length,
        totalItems: verifiedConcepts.length + verifiedExamples.length + verifiedProblems.length,
        totalSnippets,
        totalMathNodes,
        validationErrors: 0,
        elapsedMs,
      },
      chapters: parsed.chapters,
      concepts: verifiedConcepts,
      examples: verifiedExamples,
      problems: verifiedProblems,
    }),
    "utf8"
  );
  console.log(`[saved] ${outputPath}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
