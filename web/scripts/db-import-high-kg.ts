// 고등 교재 문제집(기본: 특작 수학 10-가/나)을 kg.problems 에 적재한다 (school_level = 'high').
//   1) Markdown + LaTeX → MathJaxWrapper 호환 HTML 변환 & 실제 @mathjax/src 0-오류 검증
//   2) 계층구조 2: 대단원(L4-H*, chapter_problem) + 과목(L3-HIGH-*, subject_problem) 연결. 장→단원 대응은 --map 파일이 정한다
//   3) 계층구조 1: --map 파일의 conceptLinks 에 적힌 문항만 개념(kg.math_concepts.source_id)에 연결
//
// PostgreSQL 만 쓴다. 원본 MariaDB 에는 쓰지 않으며, 이미 연동된 legacy_question_unit_id 는 그대로 둔다.
// 여러 번 실행해도 안전하다: 바뀐 문항만 갱신하고, 사람이나 다른 작업이 손댄 문항의 연결은 건드리지 않는다.
//
// 기본은 DRY RUN(트랜잭션 안에서 전체 반영·검증 후 ROLLBACK). --write 를 주어야 커밋한다.
// --restore: 이 교재의 문제와 그 연결을 지운다(역시 --write 가 있어야 커밋).
// 사용: npm run db:import-high-kg -- [--map=<단원표.json>] [--write] | [--restore [--write]]
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import pg from "pg";
import { refreshKgCache } from "./lib/refreshKgCache.mjs";
import { buildHighProblems, type HighTextbookMap, type RawHighProblem } from "../src/lib/highKgProblems.ts";
import { convertAndValidateMathJaxHtml } from "../src/lib/mathjaxHtml.ts";

const WRITER = "seed:high-kg-v1";
const SOURCE_TAG = "high-kg";

const write = process.argv.includes("--write");
const restore = process.argv.includes("--restore");
const mapArg = process.argv.find((a) => a.startsWith("--map="))?.slice("--map=".length);
const repoRoot = fileURLToPath(new URL("../../", import.meta.url));
const map: HighTextbookMap = JSON.parse(
  fs.readFileSync(mapArg ?? fileURLToPath(new URL("../db/high-textbook-tukjak.json", import.meta.url)), "utf8")
);

async function prepare() {
  const raws: RawHighProblem[] = JSON.parse(fs.readFileSync(path.join(repoRoot, map.dataset), "utf8"));
  const { problems, skipped } = buildHighProblems(raws, map);
  let equations = 0;
  const html = async (md: string, label: string, role: "body" | "solution", inline = false) => {
    if (!md) return "";
    const r = await convertAndValidateMathJaxHtml(md, label, inline, { imageRole: role });
    equations += r.mathCount;
    return r.html;
  };
  const rows = [];
  for (const p of problems) {
    rows.push({
      ...p,
      problemHtml: await html(p.problemMd, `${p.externalId}.problem`, "body"),
      keyPointHtml: p.keyPoint ? await html(p.keyPoint, `${p.externalId}.keyPoint`, "solution") : null,
      answerHtml: await html(p.answerMd, `${p.externalId}.answer`, "solution", true),
      solutionHtml: await html(p.solutionMd, `${p.externalId}.solution`, "solution"),
    });
  }
  console.log(`[MathJaxWrapper 사전 검증 통과] ${rows.length}문항 / 수식 ${equations}개 오류 0건`);
  if (skipped.length) console.log(`본문이 없어 제외: ${skipped.join(", ")}`);
  const issues = problems.filter((p) => p.answerIssue).map((p) => `${p.externalId}=${p.answerMd}(${p.answerIssue})`);
  if (issues.length) console.log(`정답 확인 필요 ${issues.length}건: ${issues.join(", ")}`);
  return { rows, skipped };
}

type EdgeRow = { problemId: string; target: string; relationKind: string; displayOrder: number; rationale: string };

// 문제의 활성 연결을 계획과 같게 맞춘다. 계획에서 빠진 연결은 지우지 않고 비활성화(이력 보존)한다.
// 다른 출처(사람의 단원 전이, p2c 등)의 연결이 하나라도 있었던 문제는 통째로 건너뛴다.
// 단원 문제로 옮긴 예제는 단원 연결에만 흔적이 남으므로, 개념을 맞출 때 그것도 함께 본다.
async function syncEdges(client: pg.Client, kind: "unit" | "concept", problemIds: string[], planned: EdgeRow[]) {
  const table = kind === "unit" ? "kg.problem_unit_edges" : "kg.problem_concept_edges";
  const target = kind === "unit" ? "unit_id" : "concept_id";
  const cast = kind === "unit" ? "text" : "bigint";
  const foreign = new Set(
    (
      await client.query(
        `SELECT problem_id::text AS id FROM ${table} WHERE problem_id = ANY($1::bigint[]) AND source <> $2
         UNION
         SELECT problem_id::text FROM kg.problem_unit_edges WHERE problem_id = ANY($1::bigint[]) AND source = 'concept-to-unit-transfer'`,
        [problemIds, SOURCE_TAG]
      )
    ).rows.map((r) => r.id as string)
  );
  const rows = JSON.stringify(planned.filter((e) => !foreign.has(e.problemId)));
  const own = problemIds.filter((id) => !foreign.has(id));
  const plan = `jsonb_to_recordset($1::jsonb) AS r("problemId" bigint, target ${cast}, "relationKind" text, "displayOrder" int, rationale text)`;

  const retired = await client.query(
    `UPDATE ${table} e SET is_active = false, superseded_at = now(), updated_at = now()
      WHERE e.is_active AND e.problem_id = ANY($2::bigint[])
        AND NOT EXISTS (SELECT 1 FROM ${plan}
                         WHERE r."problemId" = e.problem_id AND r.target = e.${target} AND r."relationKind" = e.relation_kind)
      RETURNING e.id::text AS id`,
    [rows, own]
  );
  await client.query(
    `INSERT INTO ${table} (problem_id, ${target}, relation_kind, display_order, rationale, judged_by, source)
     SELECT r."problemId", r.target, r."relationKind", r."displayOrder", r.rationale, $2, $3 FROM ${plan}
     ON CONFLICT (problem_id, ${target}${kind === "unit" ? ", relation_kind" : ""}) WHERE is_active DO UPDATE SET
       display_order = EXCLUDED.display_order, rationale = EXCLUDED.rationale, updated_at = now()
     WHERE (${table}.display_order, ${table}.rationale) IS DISTINCT FROM (EXCLUDED.display_order, EXCLUDED.rationale)`,
    [rows, WRITER, SOURCE_TAG]
  );
  await client.query(
    `UPDATE ${table} old SET superseded_by = cur.id FROM ${table} cur
      WHERE old.id = ANY($1::bigint[]) AND cur.problem_id = old.problem_id AND cur.relation_kind = old.relation_kind AND cur.is_active`,
    [retired.rows.map((r) => r.id)]
  );
  return { kept: foreign.size, retired: retired.rowCount ?? 0 };
}

async function importAll(client: pg.Client, { rows, skipped }: Awaited<ReturnType<typeof prepare>>): Promise<string> {
  const externalIds = rows.map((p) => p.externalId);

  const units = [...new Set(rows.flatMap((p) => p.units.map((u) => u.unitId)))];
  const foundUnits = new Set((await client.query(`SELECT id FROM kg.nodes WHERE id = ANY($1)`, [units])).rows.map((r) => r.id));
  const missingUnits = units.filter((u) => !foundUnits.has(u));
  if (missingUnits.length) throw new Error(`kg.nodes 에 없는 단원/과목 노드: ${missingUnits.join(", ")} (npm run db:import-high 먼저 실행)`);

  const sourceIds = [...new Set(rows.flatMap((p) => p.conceptSourceId ?? []))];
  const conceptIdBySource = new Map(
    (await client.query(`SELECT source_id, id::text AS id FROM kg.math_concepts WHERE source_id = ANY($1::int[])`, [sourceIds]))
      .rows.map((r) => [r.source_id as number, r.id as string])
  );
  const missingConcepts = sourceIds.filter((s) => !conceptIdBySource.has(s));
  if (missingConcepts.length) throw new Error(`kg.math_concepts 에 없는 개념 source_id: ${missingConcepts.join(", ")}`);

  const taken = await client.query(
    `SELECT external_id, source_book FROM kg.problems WHERE external_id = ANY($1) AND (source_book <> $2 OR school_level <> 'high')`,
    [externalIds, map.sourceBook]
  );
  if (taken.rowCount) {
    throw new Error(`다른 교재가 이미 쓰는 external_id: ${taken.rows.map((r) => `${r.external_id}(${r.source_book})`).join(", ")}`);
  }

  // 내용이 달라진 행만 갱신한다. is_active 와 legacy_question_unit_id 는 건드리지 않는다.
  const columns = [
    "section_type", "section_label", "question_format", "grade", "problem_num", "problem_md", "key_point", "answer_md",
    "solution_md", "problem_html", "key_point_html", "answer_html", "solution_html", "meta",
  ];
  const upserted = await client.query(
    `INSERT INTO kg.problems AS t (external_id, school_level, source_book, ${columns.join(", ")})
     SELECT r."externalId", 'high', $2, r."sectionType", r."sectionLabel", r."questionFormat", $3, r."problemNum", r."problemMd",
            r."keyPoint", r."answerMd", r."solutionMd", r."problemHtml", r."keyPointHtml", r."answerHtml", r."solutionHtml", r.meta
       FROM jsonb_to_recordset($1::jsonb) AS r(
         "externalId" text, "sectionType" text, "sectionLabel" text, "questionFormat" text, "problemNum" int, "problemMd" text,
         "keyPoint" text, "answerMd" text, "solutionMd" text, "problemHtml" text, "keyPointHtml" text, "answerHtml" text,
         "solutionHtml" text, meta jsonb, "displayOrder" int)
      ORDER BY r."displayOrder"
     ON CONFLICT (external_id) DO UPDATE SET ${columns.map((c) => `${c} = EXCLUDED.${c}`).join(", ")}, updated_at = now()
     WHERE (${columns.map((c) => `t.${c}`).join(", ")}) IS DISTINCT FROM (${columns.map((c) => `EXCLUDED.${c}`).join(", ")})
     RETURNING (xmax = 0) AS inserted`,
    [JSON.stringify(rows), map.sourceBook, map.grade]
  );
  const inserted = upserted.rows.filter((r) => r.inserted).length;
  const updated = upserted.rows.length - inserted;

  const stored = await client.query(`SELECT id::text AS id, external_id FROM kg.problems WHERE source_book = $1 AND school_level = 'high'`, [map.sourceBook]);
  const idByExternal = new Map(stored.rows.map((r) => [r.external_id as string, r.id as string]));
  const planned = new Set(externalIds);
  const extra = [...idByExternal.keys()].filter((id) => !planned.has(id));
  if (extra.length) throw new Error(`원본에 없는 문항이 DB 에 남아 있습니다(--restore 후 다시 적재): ${extra.join(", ")}`);

  const problemIds = rows.map((p) => idByExternal.get(p.externalId)!);
  const unitEdges = await syncEdges(client, "unit", problemIds, rows.flatMap((p) =>
    p.units.map((u) => ({
      problemId: idByExternal.get(p.externalId)!, target: u.unitId, relationKind: u.relationKind,
      displayOrder: p.displayOrder, rationale: p.unitRationale,
    }))
  ));
  const conceptEdges = await syncEdges(client, "concept", problemIds, rows.flatMap((p) =>
    p.conceptSourceId === null ? [] : [{
      problemId: idByExternal.get(p.externalId)!, target: conceptIdBySource.get(p.conceptSourceId)!, relationKind: "primary_concept",
      displayOrder: p.displayOrder, rationale: `${map.sourceBook} conceptLinks`,
    }]
  ));

  const verify = (
    await client.query(
      `SELECT count(*)::int AS problems,
              count(*) FILTER (WHERE NOT EXISTS (SELECT 1 FROM kg.problem_unit_edges e WHERE e.problem_id = p.id AND e.is_active)
                                 AND NOT EXISTS (SELECT 1 FROM kg.problem_concept_edges e WHERE e.problem_id = p.id AND e.is_active))::int AS orphans,
              (SELECT count(*)::int FROM kg.problem_unit_edges e WHERE e.is_active AND e.problem_id = ANY($1::bigint[])) AS "unitEdges",
              (SELECT count(*)::int FROM kg.problem_concept_edges e WHERE e.is_active AND e.problem_id = ANY($1::bigint[])) AS "conceptEdges"
         FROM kg.problems p WHERE p.id = ANY($1::bigint[])`,
      [problemIds]
    )
  ).rows[0];
  if (verify.problems !== rows.length || verify.orphans !== 0) throw new Error(`정합성 검증 실패: ${JSON.stringify(verify)}`);

  const summary =
    `고등 교재 ${map.sourceBook} ${rows.length}문항: 추가 ${inserted} · 갱신 ${updated} · 그대로 ${rows.length - inserted - updated}, ` +
    `단원 연결 ${verify.unitEdges}(교체 ${unitEdges.retired}, 다른 출처 유지 ${unitEdges.kept}문항), ` +
    `개념 연결 ${verify.conceptEdges}(교체 ${conceptEdges.retired}, 다른 출처 유지 ${conceptEdges.kept}문항)`;
  if (write) {
    await client.query(
      `INSERT INTO kg.work_log (category, action, summary, item_count, book_stem, detail, actor)
       VALUES ('problem', 'migrate', $1, $2, $3, $4, 'system')`,
      [summary, rows.length, map.sourceBook, JSON.stringify({ script: "db-import-high-kg", verify, inserted, updated, skipped })]
    );
  }
  return summary;
}

async function restoreAll(client: pg.Client): Promise<string> {
  const target = `SELECT id FROM kg.problems WHERE source_book = $1 AND school_level = 'high'`;
  const linked = (
    await client.query(
      `SELECT (SELECT count(*)::int FROM kg.problem_unit_edges WHERE problem_id IN (${target})) AS units,
              (SELECT count(*)::int FROM kg.problem_concept_edges WHERE problem_id IN (${target})) AS concepts,
              (SELECT count(*)::int FROM kg.problem_fix_requests WHERE problem_id IN (${target})) AS fixes`,
      [map.sourceBook]
    )
  ).rows[0];
  // 연결과 수정 요청은 ON DELETE CASCADE 로 함께 지워진다
  const deleted = await client.query(`DELETE FROM kg.problems WHERE id IN (${target})`, [map.sourceBook]);
  const summary =
    `고등 교재 ${map.sourceBook} 원복: 문제 ${deleted.rowCount}·단원 연결 ${linked.units}·개념 연결 ${linked.concepts}·수정 요청 ${linked.fixes} 삭제`;
  if (write) {
    await client.query(
      `INSERT INTO kg.work_log (category, action, summary, item_count, book_stem, detail, actor)
       VALUES ('problem', 'delete', $1, $2, $3, $4, 'system')`,
      [summary, deleted.rowCount, map.sourceBook, JSON.stringify({ script: "db-import-high-kg", linked })]
    );
  }
  return summary;
}

const connectionString = process.env.DATABASE_URL || process.env.KG_DATABASE_URL_DEV;
const client = new pg.Client(connectionString ? { connectionString } : {});
const prepared = restore ? null : await prepare();
await client.connect();
try {
  console.log(`대상 DB: ${client.host}:${client.port}/${client.database}`);
  await client.query("BEGIN");
  const summary = prepared ? await importAll(client, prepared) : await restoreAll(client);
  await client.query(write ? "COMMIT" : "ROLLBACK");
  if (write) await refreshKgCache();
  console.log(`${write ? "[COMMIT 완료]" : "[DRY RUN, ROLLBACK]"} ${summary}`);
} catch (err) {
  await client.query("ROLLBACK").catch(() => {});
  console.error("실패:", err instanceof Error ? err.message : err);
  process.exitCode = 1;
} finally {
  await client.end().catch(() => {});
}
