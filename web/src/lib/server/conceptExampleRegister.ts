import { pool } from "./l2oPool.ts";
import { stripHtml } from "./legacyDb.ts";
import { convertImportedMarkdownToMathJaxHtml } from "./importExamplesConvert.ts";
import {
  insertImportedConceptExamplesToMariaDb,
  type MariaDbImportedExampleInput,
  type MariaDbImportedExampleOutput,
} from "./legacyWriteDb.ts";
import type {
  TransactionalPool,
  TransferWorkLogPayload,
  Queryable,
} from "./problemConceptTransfer.ts";

export class ConceptExampleError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ConceptExampleError";
    this.status = status;
  }
}

export interface ImportedExampleRegisterItem {
  clientId?: number;
  sectionLabel?: string;
  sourceBook?: string;
  problemHtml: string;
  solutionHtml?: string;
  answerHtml?: string;
  hintHtml?: string | null;
  problemMd?: string;
  solutionMd?: string;
  answerMd?: string;
  hintMd?: string | null;
}

export interface ImportedExampleMapping {
  clientId: number | null;
  problemId: number;
  legacyQuestionUnitId: number;
}

// 후보 문제를 개념으로 전이한 연결의 source. 단원 연결은 남으므로 후보 목록에서 뺄 때 이 값을 본다.
export const CANDIDATE_TRANSFER_SOURCE = "candidate-transfer";

// 문제 중 후보에서 개념으로 전이한 것. 그 뒤 다른 개념으로 다시 옮겨도(superseded_by) 전이한 문제로 보고,
// 개념 연결을 끊어 단원 문제로 되돌리면 다시 후보가 된다.
export async function candidateTransferredIds(db: Queryable, problemIds: number[]): Promise<Set<number>> {
  if (problemIds.length === 0) return new Set();
  const { rows } = await db.query(
    `WITH RECURSIVE moved AS (
       SELECT id, problem_id, superseded_by, is_active
         FROM kg.problem_concept_edges
        WHERE problem_id = ANY($1::bigint[]) AND source = '${CANDIDATE_TRANSFER_SOURCE}'
       UNION
       SELECT e.id, e.problem_id, e.superseded_by, e.is_active
         FROM kg.problem_concept_edges e
         JOIN moved m ON e.id = m.superseded_by
     )
     SELECT DISTINCT problem_id::int AS id FROM moved WHERE is_active`,
    [problemIds]
  );
  return new Set(rows.map((r) => Number(r.id)));
}

export interface ConceptExampleInput {
  conceptId: number;
  problemIds?: number[];
  importedExamples?: ImportedExampleRegisterItem[];
  candidateTransfer?: boolean; // 후보 문제의 '개념전이'로 등록: 그 뒤 후보 목록에서 빠진다
  actor: string;
}

export interface ConceptExampleResult {
  ok: true;
  conceptId: number;
  added: number;
  skipped: number;
  addedProblemIds: number[];
  skippedProblemIds: number[];
  createdProblemIds: number[];
  createdLegacyQuestionUnitIds: number[];
  importedMapping: ImportedExampleMapping[];
  exampleCount: number;
}

export interface ConceptExampleDeps {
  db?: TransactionalPool;
  writeLog?: (entry: TransferWorkLogPayload) => Promise<void>;
  insertImportedToMariaDb?: typeof insertImportedConceptExamplesToMariaDb;
}

interface InferredConceptScope {
  schoolLevel: "middle" | "high" | "common";
  grade: "중1" | "중2" | "중3" | "고1" | "고2" | "고3" | null;
  fallbackCurriculumType: string;
}

function inferConceptScope(
  schoolType: string | null,
  unitIds: string[]
): InferredConceptScope {
  for (const unitId of unitIds) {
    if (
      unitId.startsWith("L4-H") ||
      unitId.startsWith("L3-HIGH-") ||
      unitId.startsWith("L4-ESSAY-")
    ) {
      if (
        unitId.startsWith("L4-HCM1-") ||
        unitId.startsWith("L4-HCM2-") ||
        unitId === "L3-HIGH-CM1" ||
        unitId === "L3-HIGH-CM2"
      ) {
        return {
          schoolLevel: "high",
          grade: "고1",
          fallbackCurriculumType: "HIGHSCHOOL_1",
        };
      }
      if (
        unitId.startsWith("L4-HALG-") ||
        unitId.startsWith("L4-HCAL1-") ||
        unitId === "L3-HIGH-ALG" ||
        unitId === "L3-HIGH-CAL1"
      ) {
        return {
          schoolLevel: "high",
          grade: "고2",
          fallbackCurriculumType: "HIGHSCHOOL_2",
        };
      }
      return {
        schoolLevel: "high",
        grade: "고3",
        fallbackCurriculumType: "HIGHSCHOOL_3",
      };
    }

    const midMatch = /^L3-MID([1-3])-/.exec(unitId) ?? /^cur:중학 수학 ([1-3])$/.exec(unitId);
    if (midMatch) {
      const g = midMatch[1] as "1" | "2" | "3";
      return {
        schoolLevel: "middle",
        grade: `중${g}` as "중1" | "중2" | "중3",
        fallbackCurriculumType: `MIDDLESCHOOL_${g}`,
      };
    }
  }

  const normalizedSchool = (schoolType ?? "").trim().toUpperCase();
  if (normalizedSchool === "HIGHSCHOOL") {
    return {
      schoolLevel: "high",
      grade: "고1",
      fallbackCurriculumType: "HIGHSCHOOL_1",
    };
  }
  if (normalizedSchool === "MIDDLESCHOOL") {
    return {
      schoolLevel: "middle",
      grade: "중1",
      fallbackCurriculumType: "MIDDLESCHOOL_1",
    };
  }

  return {
    schoolLevel: "common",
    grade: null,
    fallbackCurriculumType: "MIDDLESCHOOL_3",
  };
}

interface PreparedImportedExample {
  original: ImportedExampleRegisterItem;
  mariaInput: MariaDbImportedExampleInput;
  sectionLabel: string;
  sourceBook: string;
}

function prepareImportedExamples(
  items: ImportedExampleRegisterItem[]
): PreparedImportedExample[] {
  return items.map((item, idx) => {
    const rawProblem = (item.problemHtml ?? "").trim();
    const problemHtml = rawProblem
      ? convertImportedMarkdownToMathJaxHtml(rawProblem, { imageRole: "body" })
      : "";
    if (!problemHtml.trim()) {
      throw new ConceptExampleError("가져온 예제의 문제 내용이 비어 있습니다.", 400);
    }

    const rawSolution = (item.solutionHtml ?? "").trim();
    const solutionHtml = rawSolution
      ? convertImportedMarkdownToMathJaxHtml(rawSolution, { imageRole: "solution" })
      : "";

    const rawAnswer = (item.answerHtml ?? "").trim();
    const answerHtml = rawAnswer
      ? convertImportedMarkdownToMathJaxHtml(rawAnswer, {
          imageRole: "solution",
          inline: true,
        })
      : "";

    const rawHint = (item.hintHtml ?? "").trim();
    const hintHtml = rawHint
      ? convertImportedMarkdownToMathJaxHtml(rawHint, { imageRole: "body" })
      : null;

    const sectionLabel = (item.sectionLabel ?? "").trim() || "가져온 예제";
    const sourceBook = (item.sourceBook ?? "").trim() || "concept-examples-import";

    return {
      original: item,
      sectionLabel,
      sourceBook,
      mariaInput: {
        clientId: typeof item.clientId === "number" ? item.clientId : null,
        sourceBook,
        problemHtml,
        solutionHtml,
        answerHtml,
        hintHtml,
        problemNum: idx + 1,
      },
    };
  });
}

// 골라낸 문제를 개념의 예제로 등록한다.
// - 기존 DB 문제(problemIds): kg.problem_concept_edges 에 새 엣지 추가.
// - 가져온 JSON 예제(importedExamples): MariaDB question_units 선반영 → PG kg.problems 업서트 → kg.problem_concept_edges 연결.
export async function registerConceptExamples(
  input: ConceptExampleInput,
  deps?: ConceptExampleDeps
): Promise<ConceptExampleResult> {
  const { conceptId, actor } = input;
  const problemIds = [...new Set(input.problemIds ?? [])];
  const importedExamples = input.importedExamples ?? [];
  const judgedBy = `human:${actor}`;
  const db: TransactionalPool = deps?.db ?? (pool as unknown as TransactionalPool);

  let preparedImports: PreparedImportedExample[] = [];
  let mariaRows: MariaDbImportedExampleOutput[] = [];
  let inferredScope: InferredConceptScope = {
    schoolLevel: "common",
    grade: null,
    fallbackCurriculumType: "MIDDLESCHOOL_3",
  };

  // 1 & 2. 가져온 예제가 있는 경우:
  //   (1) 입력 정규화 + PG 사전 검증(개념 존재, 단원 기반 학년/교육과정 추론, 기존 problemIds 존재 확인)
  //   (2) MariaDB FIRST: question_units 및 연결 테이블에 커밋하여 실제 legacy_question_unit_id 획득
  if (importedExamples.length > 0) {
    preparedImports = prepareImportedExamples(importedExamples);

    let mariaConceptId: number | null = null;
    const preClient = await db.connect();
    try {
      const conceptRes = await preClient.query(
        `SELECT id::int AS id, source_id, title, school_type
           FROM kg.math_concepts
          WHERE id = $1`,
        [conceptId]
      );
      const conceptRow = conceptRes.rows[0];
      if (!conceptRow) {
        throw new ConceptExampleError("해당 개념을 찾을 수 없습니다.", 404);
      }
      const rawSourceId = conceptRow.source_id == null ? null : Number(conceptRow.source_id);
      mariaConceptId =
        rawSourceId != null && Number.isFinite(rawSourceId) && rawSourceId > 0
          ? rawSourceId
          : null;

      const unitRes = await preClient.query(
        `SELECT unit_id, is_primary
           FROM kg.concept_unit_edges
          WHERE concept_id = $1 AND is_active = true
          ORDER BY is_primary DESC, id ASC`,
        [conceptId]
      );
      const unitIds = unitRes.rows
        .map((r) => (r.unit_id == null ? "" : String(r.unit_id)))
        .filter(Boolean);
      const schoolType =
        conceptRow.school_type == null ? null : String(conceptRow.school_type);
      inferredScope = inferConceptScope(schoolType, unitIds);

      if (problemIds.length > 0) {
        const probRes = await preClient.query(
          `SELECT id::int AS id, source_book
             FROM kg.problems
            WHERE id = ANY($1::bigint[]) AND is_active = true`,
          [problemIds]
        );
        const found = new Set(probRes.rows.map((r) => Number(r.id)));
        const missing = problemIds.filter((id) => !found.has(id));
        if (missing.length > 0) {
          throw new ConceptExampleError(
            `문제를 찾을 수 없습니다: ${missing.join(",")}`,
            404
          );
        }
      }
    } finally {
      preClient.release();
    }

    const insertMaria =
      deps?.insertImportedToMariaDb ?? insertImportedConceptExamplesToMariaDb;
    mariaRows = await insertMaria({
      concept: {
        conceptId,
        mariaConceptId,
        fallbackCurriculumType: inferredScope.fallbackCurriculumType,
      },
      actor,
      items: preparedImports.map((p) => p.mariaInput),
    });
  }

  // 3. PostgreSQL KG 트랜잭션 (importedExamples 가 비어 있으면 기존 흐름 그대로 유지)
  const client = await db.connect();

  let result: ConceptExampleResult;
  let conceptTitle = "";
  let sourceBook: string | null = null;

  try {
    await client.query("BEGIN");

    const conceptRes = await client.query(
      `SELECT id::int AS id, source_id, title
         FROM kg.math_concepts
        WHERE id = $1`,
      [conceptId]
    );
    const conceptRow = conceptRes.rows[0];
    if (!conceptRow) throw new ConceptExampleError("해당 개념을 찾을 수 없습니다.", 404);
    conceptTitle =
      stripHtml(conceptRow.title == null ? null : String(conceptRow.title)).trim() ||
      `개념 #${conceptId}`;

    if (problemIds.length > 0) {
      const probRes = await client.query(
        `SELECT id::int AS id, source_book
           FROM kg.problems
          WHERE id = ANY($1::bigint[]) AND is_active = true`,
        [problemIds]
      );
      const found = new Set(probRes.rows.map((r) => Number(r.id)));
      const missing = problemIds.filter((id) => !found.has(id));
      if (missing.length > 0) {
        throw new ConceptExampleError(`문제를 찾을 수 없습니다: ${missing.join(",")}`, 404);
      }
      const firstBook = probRes.rows.find((r) => r.source_book != null)?.source_book;
      sourceBook = firstBook == null ? null : String(firstBook);
    }

    const createdProblemIds: number[] = [];
    const createdLegacyQuestionUnitIds: number[] = [];
    const importedMapping: ImportedExampleMapping[] = [];
    const importedProblemIdSet = new Set<number>();

    for (let i = 0; i < mariaRows.length; i++) {
      const mariaRow = mariaRows[i];
      const prepared = preparedImports[i];
      const orig = prepared.original;

      const externalId = `CE-IMP-C${conceptId}-${mariaRow.legacyQuestionUnitId}`;
      const problemMd =
        orig.problemMd?.trim() ||
        stripHtml(mariaRow.problemHtml).trim() ||
        mariaRow.problemHtml.trim();
      const answerMd =
        orig.answerMd?.trim() ||
        stripHtml(mariaRow.answerHtml).trim() ||
        "풀이 참조";
      const solutionMd = orig.solutionMd ?? "";
      const hintMd =
        orig.hintMd && orig.hintMd.trim()
          ? orig.hintMd.trim()
          : mariaRow.hintHtml
            ? stripHtml(mariaRow.hintHtml).trim() || null
            : null;
      const answerHtmlForPg = mariaRow.answerHtml || "<div>풀이 참조</div>";
      const meta = JSON.stringify({
        importedBy: actor,
        conceptId,
        sourceKey: mariaRow.sourceKey,
        clientId: mariaRow.clientId,
      });

      const insProbRes = await client.query(
        `INSERT INTO kg.problems (
           external_id,
           legacy_question_unit_id,
           school_level,
           source_book,
           section_type,
           section_label,
           question_format,
           grade,
           problem_num,
           problem_md,
           hint,
           answer_md,
           solution_md,
           problem_html,
           hint_html,
           answer_html,
           solution_html,
           meta,
           is_active,
           updated_at
         )
         VALUES (
           $1, $2, $3, $4, 'concept_example', $5, '서술형/단답형', $6, $7,
           $8, $9, $10, $11, $12, $13, $14, $15, $16::jsonb, true, now()
         )
         ON CONFLICT (legacy_question_unit_id) DO UPDATE SET
           source_book = EXCLUDED.source_book,
           section_label = EXCLUDED.section_label,
           problem_md = EXCLUDED.problem_md,
           hint = EXCLUDED.hint,
           answer_md = EXCLUDED.answer_md,
           solution_md = EXCLUDED.solution_md,
           problem_html = EXCLUDED.problem_html,
           hint_html = EXCLUDED.hint_html,
           answer_html = EXCLUDED.answer_html,
           solution_html = EXCLUDED.solution_html,
           meta = EXCLUDED.meta,
           is_active = true,
           updated_at = now()
         RETURNING id::int AS id`,
        [
          externalId,
          mariaRow.legacyQuestionUnitId,
          inferredScope.schoolLevel,
          prepared.sourceBook,
          prepared.sectionLabel,
          inferredScope.grade,
          prepared.mariaInput.problemNum,
          problemMd,
          hintMd,
          answerMd,
          solutionMd,
          mariaRow.problemHtml,
          mariaRow.hintHtml,
          answerHtmlForPg,
          mariaRow.solutionHtml,
          meta,
        ]
      );

      const createdId = Number(insProbRes.rows[0]?.id);
      if (!Number.isInteger(createdId) || createdId <= 0) {
        throw new Error("kg.problems 업서트에서 유효한 id를 받지 못했습니다.");
      }

      createdProblemIds.push(createdId);
      createdLegacyQuestionUnitIds.push(mariaRow.legacyQuestionUnitId);
      importedMapping.push({
        clientId: mariaRow.clientId,
        problemId: createdId,
        legacyQuestionUnitId: mariaRow.legacyQuestionUnitId,
      });
      importedProblemIdSet.add(createdId);
      if (sourceBook == null) {
        sourceBook = prepared.sourceBook;
      }
    }

    const orderRes = await client.query(
      `SELECT COALESCE(MAX(display_order), 0)::int AS max_order
         FROM kg.problem_concept_edges
        WHERE concept_id = $1 AND is_active = true`,
      [conceptId]
    );
    let nextOrder = Number(orderRes.rows[0]?.max_order ?? 0) + 1;

    const allTargetProblemIds = [...new Set([...problemIds, ...createdProblemIds])];
    const addedProblemIds: number[] = [];
    const skippedProblemIds: number[] = [];

    for (const problemId of allTargetProblemIds) {
      const edges = await client.query(
        `SELECT concept_id::int AS concept_id, is_primary
           FROM kg.problem_concept_edges
          WHERE problem_id = $1 AND is_active = true
          FOR UPDATE`,
        [problemId]
      );
      if (edges.rows.some((r) => Number(r.concept_id) === conceptId)) {
        if (input.candidateTransfer) {
          await client.query(
            `UPDATE kg.problem_concept_edges
                SET source = '${CANDIDATE_TRANSFER_SOURCE}', judged_by = $3, updated_at = now()
              WHERE problem_id = $1 AND concept_id = $2 AND is_active = true`,
            [problemId, conceptId, judgedBy]
          );
        }
        skippedProblemIds.push(problemId);
        continue;
      }
      const hasPrimary = edges.rows.some((r) => Boolean(r.is_primary));
      const edgeSource = importedProblemIdSet.has(problemId)
        ? "concept-examples-import"
        : input.candidateTransfer
          ? CANDIDATE_TRANSFER_SOURCE
          : "concept-examples";
      await client.query(
        `INSERT INTO kg.problem_concept_edges (
           problem_id, concept_id, is_primary, relation_kind, display_order,
           confidence, judged_by, rationale, source
         )
         VALUES ($1, $2, $3, ${hasPrimary ? "'secondary_concept'" : "'primary_concept'"}, $4, NULL, $5, NULL, '${edgeSource}')`,
        [problemId, conceptId, !hasPrimary, nextOrder, judgedBy]
      );
      nextOrder += 1;
      addedProblemIds.push(problemId);
    }

    const countRes = await client.query(
      `SELECT COUNT(DISTINCT pce.problem_id)::int AS example_count
         FROM kg.problem_concept_edges pce
         JOIN kg.problems p ON p.id = pce.problem_id AND p.is_active = true
        WHERE pce.is_active = true AND pce.concept_id = $1`,
      [conceptId]
    );

    await client.query("COMMIT");

    result = {
      ok: true,
      conceptId,
      added: addedProblemIds.length,
      skipped: skippedProblemIds.length,
      addedProblemIds,
      skippedProblemIds,
      createdProblemIds,
      createdLegacyQuestionUnitIds,
      importedMapping,
      exampleCount: Number(countRes.rows[0]?.example_count ?? 0),
    };
  } catch (e) {
    await client.query("ROLLBACK").catch(() => {});
    throw e;
  } finally {
    client.release();
  }

  if (result.added > 0 && deps?.writeLog) {
    try {
      await deps.writeLog({
        category: "problem",
        action: "migrate",
        summary: `개념 예제 등록: '${conceptTitle}' +${result.added}개`,
        itemCount: result.added,
        bookStem: sourceBook,
        actor,
        detail: {
          conceptId,
          addedProblemIds: result.addedProblemIds,
          skippedProblemIds: result.skippedProblemIds,
          createdProblemIds: result.createdProblemIds,
          createdLegacyQuestionUnitIds: result.createdLegacyQuestionUnitIds,
        },
      });
    } catch (e) {
      console.error("[concept-examples] work_log 기록 실패", e);
    }
  }

  return result;
}
