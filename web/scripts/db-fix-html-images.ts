// DB 전체(MariaDB math_concepts / question_units + PostgreSQL kg.math_concepts / kg.problems)의
//   1) 잔존 Markdown 텍스트 및 이미지 href(![alt](url)) → MathJaxWrapper 호환 HTML + <img> 태그 전환
//   2) 비인라인 <img> 너비 표준화:
//      - 본문(개념 내용 / 문제 내용): style="width:960px;max-width:100%;height:auto;"
//      - 해답 문장(문제 풀이 / 해답 / 답안 / 힌트): style="width:420px;max-width:100%;height:auto;"
//      - 인라인 이미지(문장 중간 삽입) 및 레거시 hwp-img-id 썸네일은 유지
//
// 배치 UPDATE(MariaDB CASE 25건 / PostgreSQL UNNEST 50건)로 고속·원자적으로 반영한다.
// 기본은 DRY RUN(트랜잭션 내 변환 + 전수 검증 후 ROLLBACK). --write 를 주어야 커밋한다.
import pg from "pg";
import { refreshKgCache } from "./lib/refreshKgCache.mjs";
import mysql, { type RowDataPacket } from "mysql2/promise";
import {
  applyNonInlineImageWidths,
  replaceRawMarkdownImagesInHtml,
  type ImageWidthRole,
} from "../src/lib/mathjaxHtmlConvert.ts";
import { suhakDokbonMdToMathJaxHtml } from "../src/lib/suhakDokbonHtml.ts";

const MARKER_START = "<!-- suhak-dokbon-v1:start -->";
const MARKER_END = "<!-- suhak-dokbon-v1:end -->";
const MARKER_RE = /<!-- suhak-dokbon-v1:start -->([\s\S]*?)<!-- suhak-dokbon-v1:end -->/g;

const write = process.argv.includes("--write");
const pgConnStr = process.env.DATABASE_URL || process.env.KG_DATABASE_URL_DEV;
const mariaDsn = process.env.MARIADB_DSN;
if (!mariaDsn) throw new Error("MARIADB_DSN 환경변수가 설정되지 않았습니다.");

function chunk<T>(arr: T[], size: number): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < arr.length; i += size) out.push(arr.slice(i, i + size));
  return out;
}

// 레거시 HWP 썸네일(hwp-img-id)은 건드리지 않고, 일반 https:// 비인라인 <img> 만 width 적용
function normalizeBodyOrSolutionHtml(html: string, role: ImageWidthRole): string {
  if (!html) return html;
  const protectedTags: string[] = [];
  const masked = html.replace(/<img\b[^>]*\bhwp-img-id\b[^>]*>/gi, (m) => {
    const idx = protectedTags.length;
    protectedTags.push(m);
    return `__HWP_IMG_TOKEN_${idx}__`;
  });
  let out = replaceRawMarkdownImagesInHtml(masked, role);
  out = applyNonInlineImageWidths(out, role);
  out = out.replace(/__HWP_IMG_TOKEN_(\d+)__/g, (_m, i) => protectedTags[Number(i)]);
  return out;
}

function extractMarkerInner(text: string | null | undefined): string | null {
  if (!text) return null;
  const s = text.indexOf(MARKER_START);
  const e = text.indexOf(MARKER_END);
  if (s === -1 || e === -1 || e <= s) return null;
  return text.slice(s + MARKER_START.length, e);
}

function fixConceptStatement(rawText: string, htmlRef: string | null): string {
  if (!rawText) return rawText;
  const htmlMarkerInner = extractMarkerInner(htmlRef);
  const hasCleanHtmlMarker =
    htmlMarkerInner != null &&
    /<(?:div|strong|hr|img|table)\b/i.test(htmlMarkerInner) &&
    !/!\[[^\]]*\]\(https?:\/\//i.test(htmlMarkerInner);

  let out = rawText;
  if (out.includes(MARKER_START) && out.includes(MARKER_END)) {
    out = out.replace(MARKER_RE, (_full, inner: string) => {
      const looksLikeMarkdown =
        /!\[[^\]]*\]\(https?:\/\//i.test(inner) ||
        /^#{2,6}\s+/m.test(inner) ||
        /^---\s*$/m.test(inner) ||
        !/<(?:div|strong|p|table)\b/i.test(inner);

      let convertedInner: string;
      if (looksLikeMarkdown) {
        if (hasCleanHtmlMarker) {
          convertedInner = htmlMarkerInner!;
        } else {
          const parts = inner
            .split(/\n---\n/)
            .map((part) => part.trim())
            .filter(Boolean)
            .map((part) => suhakDokbonMdToMathJaxHtml(part, false, { imageRole: "body" }));
          convertedInner = `\n<hr />\n${parts.join("\n<hr />\n")}\n`;
        }
      } else {
        convertedInner = inner;
      }
      convertedInner = normalizeBodyOrSolutionHtml(convertedInner, "body");
      return `${MARKER_START}${convertedInner.startsWith("\n") ? "" : "\n"}${convertedInner}${convertedInner.endsWith("\n") ? "" : "\n"}${MARKER_END}`;
    });
  }

  return normalizeBodyOrSolutionHtml(out, "body");
}

function toMariaUtf8(s: string): string {
  let out = "";
  for (const ch of s) {
    if ((ch.codePointAt(0) ?? 0) <= 0xffff) out += ch;
  }
  return out;
}

const t0 = Date.now();
const maria = await mysql.createConnection(mariaDsn);
const pgClient = new pg.Client(pgConnStr ? { connectionString: pgConnStr } : {});
await pgClient.connect();

try {
  await maria.beginTransaction();
  await pgClient.query("BEGIN");

  // 1. MariaDB math_concepts
  const [mConcepts] = await maria.query<RowDataPacket[]>(
    `SELECT id, raw_statement, html_statement
       FROM math_concepts
      WHERE raw_statement LIKE '%<!-- suhak-dokbon-v1:start -->%'
         OR html_statement LIKE '%<!-- suhak-dokbon-v1:start -->%'
         OR raw_statement LIKE '%![%'
         OR html_statement LIKE '%![%'
         OR raw_statement LIKE '%<img%'
         OR html_statement LIKE '%<img%'`
  );

  const mariaMcUpdates: Array<{ id: number; raw: string | null; html: string | null }> = [];
  for (const r of mConcepts) {
    const origRaw = r.raw_statement == null ? "" : String(r.raw_statement);
    const origHtml = r.html_statement == null ? "" : String(r.html_statement);
    const nextRaw = origRaw ? toMariaUtf8(fixConceptStatement(origRaw, origHtml)) : origRaw;
    const nextHtml = origHtml ? toMariaUtf8(fixConceptStatement(origHtml, origHtml)) : origHtml;
    if (nextRaw !== origRaw || nextHtml !== origHtml) {
      mariaMcUpdates.push({
        id: Number(r.id),
        raw: r.raw_statement == null ? null : nextRaw,
        html: r.html_statement == null ? null : nextHtml,
      });
    }
  }
  for (const batch of chunk(mariaMcUpdates, 20)) {
    const ids = batch.map((b) => b.id);
    const rawCases = batch.map(() => "WHEN ? THEN ?").join(" ");
    const htmlCases = batch.map(() => "WHEN ? THEN ?").join(" ");
    const params: Array<number | string | null> = [];
    for (const b of batch) params.push(b.id, b.raw);
    for (const b of batch) params.push(b.id, b.html);
    params.push(...ids);
    await maria.query(
      `UPDATE math_concepts
          SET raw_statement = CASE id ${rawCases} END,
              html_statement = CASE id ${htmlCases} END,
              updated_at = NOW()
        WHERE id IN (${ids.map(() => "?").join(",")})`,
      params
    );
  }
  console.log(`[1/4] MariaDB math_concepts ${mariaMcUpdates.length}건 갱신 (${Date.now() - t0}ms)`);

  // 2. PostgreSQL kg.math_concepts
  const pgConcepts = (
    await pgClient.query<{ id: string; statement: string; html_statement: string | null }>(
      `SELECT id::text, statement, html_statement
         FROM kg.math_concepts
        WHERE statement LIKE '%<!-- suhak-dokbon-v1:start -->%'
           OR html_statement LIKE '%<!-- suhak-dokbon-v1:start -->%'
           OR statement LIKE '%![%'
           OR html_statement LIKE '%![%'
           OR statement LIKE '%<img%'
           OR html_statement LIKE '%<img%'`
    )
  ).rows;

  const pgMcUpdates: Array<{ id: string; stmt: string; html: string | null }> = [];
  for (const r of pgConcepts) {
    const origStmt = r.statement ?? "";
    const origHtml = r.html_statement ?? "";
    const nextStmt = origStmt ? fixConceptStatement(origStmt, origHtml) : origStmt;
    const nextHtml = r.html_statement != null ? fixConceptStatement(origHtml, origHtml) : null;
    if (nextStmt !== origStmt || nextHtml !== r.html_statement) {
      pgMcUpdates.push({ id: r.id, stmt: nextStmt, html: nextHtml });
    }
  }
  for (const batch of chunk(pgMcUpdates, 40)) {
    await pgClient.query(
      `UPDATE kg.math_concepts AS mc
          SET statement = v.stmt,
              html_statement = v.html,
              updated_at = now()
         FROM UNNEST($1::bigint[], $2::text[], $3::text[]) AS v(id, stmt, html)
        WHERE mc.id = v.id`,
      [batch.map((b) => b.id), batch.map((b) => b.stmt), batch.map((b) => b.html)]
    );
  }
  console.log(`[2/4] PG kg.math_concepts ${pgMcUpdates.length}건 갱신 (${Date.now() - t0}ms)`);

  // 3. MariaDB question_units (본문 960px, 해답·답안 420px, 잔여 ![ → <img>)
  const [mUnits] = await maria.query<RowDataPacket[]>(
    `SELECT id, raw_statement, raw_note_statement, answer_html
       FROM question_units
      WHERE raw_statement LIKE '%![%'
         OR raw_note_statement LIKE '%![%'
         OR answer_html LIKE '%![%'
         OR raw_statement LIKE '%<img%'
         OR raw_note_statement LIKE '%<img%'
         OR answer_html LIKE '%<img%'`
  );

  const mariaQuUpdates: Array<{ id: number; stmt: string | null; note: string | null; ans: string | null }> = [];
  for (const r of mUnits) {
    const origStmt = r.raw_statement == null ? "" : String(r.raw_statement);
    const origNote = r.raw_note_statement == null ? "" : String(r.raw_note_statement);
    const origAns = r.answer_html == null ? "" : String(r.answer_html);

    const nextStmt = origStmt ? toMariaUtf8(normalizeBodyOrSolutionHtml(origStmt, "body")) : origStmt;
    const nextNote = origNote ? toMariaUtf8(normalizeBodyOrSolutionHtml(origNote, "solution")) : origNote;
    const nextAns = origAns ? toMariaUtf8(normalizeBodyOrSolutionHtml(origAns, "solution")) : origAns;

    if (nextStmt !== origStmt || nextNote !== origNote || nextAns !== origAns) {
      mariaQuUpdates.push({
        id: Number(r.id),
        stmt: r.raw_statement == null ? null : nextStmt,
        note: r.raw_note_statement == null ? null : nextNote,
        ans: r.answer_html == null ? null : nextAns,
      });
    }
  }
  for (const batch of chunk(mariaQuUpdates, 40)) {
    const ids = batch.map((b) => b.id);
    const stmtCases = batch.map(() => "WHEN ? THEN ?").join(" ");
    const noteCases = batch.map(() => "WHEN ? THEN ?").join(" ");
    const ansCases = batch.map(() => "WHEN ? THEN ?").join(" ");
    const params: Array<number | string | null> = [];
    for (const b of batch) params.push(b.id, b.stmt);
    for (const b of batch) params.push(b.id, b.note);
    for (const b of batch) params.push(b.id, b.ans);
    params.push(...ids);
    await maria.query(
      `UPDATE question_units
          SET raw_statement = CASE id ${stmtCases} END,
              raw_note_statement = CASE id ${noteCases} END,
              answer_html = CASE id ${ansCases} END,
              updated_at = NOW()
        WHERE id IN (${ids.map(() => "?").join(",")})`,
      params
    );
  }
  console.log(`[3/4] MariaDB question_units ${mariaQuUpdates.length}건 갱신 (${Date.now() - t0}ms)`);

  // 4. PostgreSQL kg.problems (problem_html 960px, solution/answer/hint/key_point_html 420px)
  const pgProbs = (
    await pgClient.query<{
      id: string;
      problem_html: string;
      solution_html: string;
      answer_html: string;
      hint_html: string | null;
      key_point_html: string | null;
    }>(
      `SELECT id::text, problem_html, solution_html, answer_html, hint_html, key_point_html
         FROM kg.problems
        WHERE problem_html LIKE '%![%' OR problem_html LIKE '%<img%'
           OR solution_html LIKE '%![%' OR solution_html LIKE '%<img%'
           OR answer_html LIKE '%![%' OR answer_html LIKE '%<img%'
           OR hint_html LIKE '%![%' OR hint_html LIKE '%<img%'
           OR key_point_html LIKE '%![%' OR key_point_html LIKE '%<img%'`
    )
  ).rows;

  const pgProbUpdates: Array<{
    id: string;
    prob: string;
    sol: string;
    ans: string;
    hint: string | null;
    kp: string | null;
  }> = [];
  for (const r of pgProbs) {
    const nextProb = normalizeBodyOrSolutionHtml(r.problem_html ?? "", "body");
    const nextSol = normalizeBodyOrSolutionHtml(r.solution_html ?? "", "solution");
    const nextAns = normalizeBodyOrSolutionHtml(r.answer_html ?? "", "solution");
    const nextHint = r.hint_html != null ? normalizeBodyOrSolutionHtml(r.hint_html, "solution") : null;
    const nextKp = r.key_point_html != null ? normalizeBodyOrSolutionHtml(r.key_point_html, "solution") : null;

    if (
      nextProb !== (r.problem_html ?? "") ||
      nextSol !== (r.solution_html ?? "") ||
      nextAns !== (r.answer_html ?? "") ||
      nextHint !== r.hint_html ||
      nextKp !== r.key_point_html
    ) {
      pgProbUpdates.push({ id: r.id, prob: nextProb, sol: nextSol, ans: nextAns, hint: nextHint, kp: nextKp });
    }
  }
  for (const batch of chunk(pgProbUpdates, 80)) {
    await pgClient.query(
      `UPDATE kg.problems AS p
          SET problem_html = v.prob,
              solution_html = v.sol,
              answer_html = v.ans,
              hint_html = v.hint,
              key_point_html = v.kp,
              updated_at = now()
         FROM UNNEST($1::bigint[], $2::text[], $3::text[], $4::text[], $5::text[], $6::text[])
              AS v(id, prob, sol, ans, hint, kp)
        WHERE p.id = v.id`,
      [
        batch.map((b) => b.id),
        batch.map((b) => b.prob),
        batch.map((b) => b.sol),
        batch.map((b) => b.ans),
        batch.map((b) => b.hint),
        batch.map((b) => b.kp),
      ]
    );
  }
  console.log(`[4/4] PG kg.problems ${pgProbUpdates.length}건 갱신 (${Date.now() - t0}ms)`);

  // 5. 전수 무결성 검증: 잔여 Markdown 이미지 문법(![...](http...)) 0건 확인
  const [mMcRem] = await maria.query<RowDataPacket[]>(
    `SELECT COUNT(*) AS n FROM math_concepts WHERE raw_statement REGEXP '!\\\\[[^\\\\]]*\\\\]\\\\(https?://' OR html_statement REGEXP '!\\\\[[^\\\\]]*\\\\]\\\\(https?://'`
  );
  const [mQuRem] = await maria.query<RowDataPacket[]>(
    `SELECT COUNT(*) AS n FROM question_units WHERE raw_statement REGEXP '!\\\\[[^\\\\]]*\\\\]\\\\(https?://' OR raw_note_statement REGEXP '!\\\\[[^\\\\]]*\\\\]\\\\(https?://' OR answer_html REGEXP '!\\\\[[^\\\\]]*\\\\]\\\\(https?://'`
  );
  const pgMcRem = (
    await pgClient.query<{ n: number }>(
      `SELECT COUNT(*)::int AS n FROM kg.math_concepts WHERE statement ~ '!\\[[^\\]]*\\]\\(https?://' OR coalesce(html_statement,'') ~ '!\\[[^\\]]*\\]\\(https?://'`
    )
  ).rows[0].n;
  const pgProbRem = (
    await pgClient.query<{ n: number }>(
      `SELECT COUNT(*)::int AS n FROM kg.problems WHERE problem_html ~ '!\\[[^\\]]*\\]\\(https?://' OR solution_html ~ '!\\[[^\\]]*\\]\\(https?://' OR answer_html ~ '!\\[[^\\]]*\\]\\(https?://'`
    )
  ).rows[0].n;

  if (Number(mMcRem[0].n) !== 0 || Number(mQuRem[0].n) !== 0 || pgMcRem !== 0 || pgProbRem !== 0) {
    throw new Error(
      `잔여 Markdown 이미지가 남아 있습니다: mariaMc=${mMcRem[0].n}, mariaQu=${mQuRem[0].n}, pgMc=${pgMcRem}, pgProb=${pgProbRem}`
    );
  }

  const pgWidthCheck = (
    await pgClient.query(`
      SELECT
        (SELECT COUNT(*)::int FROM kg.math_concepts WHERE statement LIKE '%width:960px%') AS concept_960,
        (SELECT COUNT(*)::int FROM kg.problems WHERE problem_html LIKE '%width:960px%') AS problem_960,
        (SELECT COUNT(*)::int FROM kg.problems WHERE solution_html LIKE '%width:420px%') AS solution_420
    `)
  ).rows[0];

  const summary =
    `HTML·<img> 변환 및 너비 표준화(본문 960px / 해답 420px): ` +
    `MariaDB math_concepts ${mariaMcUpdates.length}건, question_units ${mariaQuUpdates.length}건, ` +
    `PG kg.math_concepts ${pgMcUpdates.length}건, kg.problems ${pgProbUpdates.length}건 갱신 ` +
    `(잔여 Markdown 이미지 0건, width 적용: ${JSON.stringify(pgWidthCheck)}, ${Date.now() - t0}ms)`;

  if (write) {
    await pgClient.query(
      `INSERT INTO kg.work_log (category, action, summary, item_count, detail, actor)
       VALUES ('concept', 'update', $1, $2, $3, 'system')`,
      [
        summary,
        mariaMcUpdates.length + mariaQuUpdates.length + pgMcUpdates.length + pgProbUpdates.length,
        JSON.stringify({
          script: "db-fix-html-images",
          mariaMcUpdated: mariaMcUpdates.length,
          mariaQuUpdated: mariaQuUpdates.length,
          pgMcUpdated: pgMcUpdates.length,
          pgProbUpdated: pgProbUpdates.length,
          pgWidthCheck,
        }),
      ]
    );
    await maria.commit();
    await pgClient.query("COMMIT");
    await refreshKgCache();
  } else {
    await maria.rollback();
    await pgClient.query("ROLLBACK");
  }

  console.log(`${write ? "[COMMIT 완료]" : "[DRY RUN, ROLLBACK]"} ${summary}`);
} catch (err) {
  await maria.rollback().catch(() => {});
  await pgClient.query("ROLLBACK").catch(() => {});
  console.error("실패:", err instanceof Error ? err.message : err);
  process.exitCode = 1;
} finally {
  await maria.end().catch(() => {});
  await pgClient.end().catch(() => {});
}
