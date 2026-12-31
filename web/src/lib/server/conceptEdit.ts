import type pg from "pg";
import { syncConceptFromLegacy, type SyncResult } from "../c2w/server/legacySync.ts";
import { convertImportedMarkdownToMathJaxHtml } from "../importedMarkdownHtml.ts";
import type { Unit } from "../l2o/units.ts";
import type { OntologyConceptDTO } from "../mathOntology.ts";
import { validateMathJaxHtml } from "../mathjaxHtml.ts";
import { FIRST_SOURCE_ID, TEXTBOOK_WRITER } from "../textbookSource.ts";
import { moveDirect } from "./conceptUnitEdges.ts";
import { invalidateKgCache } from "./kgCache.ts";
import {
  fetchAffectedChaptersForConcepts,
  propagateConceptDeleteToCache,
  propagateConceptSyncToCache,
  type AffectedChapterRef,
} from "./kgCacheWarm.ts";
import { pool } from "./l2oPool.ts";
import { conceptStatementView, stripHtml } from "./legacyDb.ts";
import { getWritePool, toMariaUtf8, type MariaDbConnection, type MariaDbWritePool } from "./legacyWriteDb.ts";
import { curriculumOfUnit, mariaChapterOf, mathFieldOfUnit } from "./mariaUnitMapping.ts";
import { writeWorkLog, type WorkLogEntry } from "./workLog.ts";

// 개념 등록·수정: 원본 MariaDB math_concepts 에 먼저 저장하고 kg.math_concepts·kg.concept_unit_edges 에 전파한 뒤 KG 캐시를 갱신한다.

export class ConceptEditError extends Error {
  readonly status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = "ConceptEditError";
    this.status = status;
  }
}

/** created: 새 개념, moved: 단원 이동, content: 제목·본문만 수정 */
type ConceptCacheChange = "created" | "moved" | "content";
/** redis: Redis 저장 완료, memory: Redis 에 닿지 못해 이 서버의 메모리에만 저장, failed: 다시 저장하지 못함 */
export type ConceptCacheStatus = "redis" | "memory" | "failed";

interface ConceptCacheResult {
  concept: OntologyConceptDTO | null;
  status: ConceptCacheStatus;
}

export interface ConceptEditDeps {
  db?: pg.Pool;
  maria?: MariaDbWritePool;
  listUnits?: () => Promise<Unit[]>;
  sync?: (db: pg.Pool, conceptId: number) => Promise<SyncResult>;
  moveUnit?: (conceptId: number, unitId: string, actor: string) => Promise<unknown>;
  refreshCache?: (conceptId: number, change: ConceptCacheChange) => Promise<ConceptCacheResult>;
  writeLog?: (entry: WorkLogEntry) => Promise<void>;
}

export interface ConceptSource {
  conceptId: number;
  legacyConceptId: number;
  title: string;
  statement: string;
  unitId: string | null;
}

export interface ConceptSaveResponse {
  ok: true;
  conceptId: number;
  legacyConceptId: number;
  unitId: string | null;
  previousUnitId: string | null;
  /** 원본은 저장됐지만 KG 반영이 실패한 경우의 이유. 같은 내용을 다시 저장하면 이어서 반영된다. */
  kgError: string | null;
  cacheStatus: ConceptCacheStatus;
  concept: OntologyConceptDTO | null;
}

const msg = (e: unknown) => (e instanceof Error ? e.message : String(e));

const defaultListUnits = async () => (await import("./l2oUnits.ts")).listUnits();
const defaultMoveUnit = async (conceptId: number, unitId: string, actor: string) =>
  (await import("./conceptUnit.ts")).moveConceptUnit(conceptId, unitId, "개념 수정", actor);
const defaultSync = (db: pg.Pool, conceptId: number) =>
  syncConceptFromLegacy(db, conceptId, undefined, { skipCacheInvalidate: true, allowTextbookOverwrite: true });

// 등록은 단원 트리와 새 단원만 덮어써 나머지 캐시를 살려 둔다.
// 단원 이동은 옛 단원의 개념·문제 목록도 달라지므로 전체를 비운 뒤 트리와 새 단원을 다시 채운다.
async function defaultRefreshCache(conceptId: number, change: ConceptCacheChange): Promise<ConceptCacheResult> {
  if (change === "moved") await invalidateKgCache();
  const r = await propagateConceptSyncToCache({ conceptId, includeTree: change !== "content" });
  return { concept: r.concept, status: r.mode === "targeted" && r.updatedKeys > 0 ? r.backend : "failed" };
}

// 짝 없는 '$' 라도 "$5" 같은 금액 표기는 화면에 그대로 보이므로 오류가 아니다
const isPrice = (snippet: string) => /\$\d[\d,.]*(?=\s|[가-힣]|$)/.test(snippet) && !snippet.includes("\\");

/** 화면과 같은 MathJax 로 미리 조판해 보고, 깨지는 수식이 있으면 저장하지 않고 위치를 알린다. */
async function assertRenders(fields: { label: string; html: string | null }[]): Promise<void> {
  const found: string[] = [];
  for (const { label, html } of fields) {
    if (!html) continue;
    const { errors } = await validateMathJaxHtml(html);
    for (const e of errors) {
      // snippet 이 없는 tex 항목은 같은 수식의 merror 항목과 겹친다
      if (!e.snippet || (e.kind === "delimiter" && isPrice(e.snippet))) continue;
      found.push(`${label}의 "${e.snippet}" (${e.message})`);
    }
  }
  if (found.length === 0) return;
  const more = found.length > 3 ? ` 외 ${found.length - 3}건` : "";
  throw new ConceptEditError(`화면에서 깨지는 수식이 있어 저장하지 않았습니다. ${found.slice(0, 3).join(", ")}${more}`, 422);
}

async function findUnit(unitId: string, deps: ConceptEditDeps): Promise<Unit> {
  const unit = (await (deps.listUnits ?? defaultListUnits)()).find((u) => u.unitId === unitId);
  if (!unit) throw new ConceptEditError(`없는 단원입니다: ${unitId}`, 400);
  return unit;
}

async function refreshAndLog(
  deps: ConceptEditDeps,
  conceptId: number,
  change: ConceptCacheChange,
  entry: WorkLogEntry
): Promise<{ concept: OntologyConceptDTO | null; cacheStatus: ConceptCacheStatus }> {
  let cache: ConceptCacheResult = { concept: null, status: "failed" };
  try {
    cache = await (deps.refreshCache ?? defaultRefreshCache)(conceptId, change);
  } catch (e) {
    console.error("[concept-edit] 캐시 갱신 실패", e);
  }
  try {
    await (deps.writeLog ?? writeWorkLog)(entry);
  } catch (e) {
    console.error("[concept-edit] 작업 이력 기록 실패", e);
  }
  return { concept: cache.concept, cacheStatus: cache.status };
}

const linkChapter = (conn: MariaDbConnection, legacyId: number, chapterId: number) =>
  conn.query(`INSERT IGNORE INTO math_concept_chapters (concept_id, chapter_id) VALUES (?, ?)`, [legacyId, chapterId]);

export async function createConcept(
  input: { title: string; statement: string; unitId: string; actor: string },
  deps: ConceptEditDeps = {}
): Promise<ConceptSaveResponse> {
  const { unitId, actor } = input;
  const db = deps.db ?? pool;
  const unit = await findUnit(unitId, deps);
  const title = toMariaUtf8(input.title).trim();
  const statement = toMariaUtf8(convertImportedMarkdownToMathJaxHtml(input.statement));
  if (!title || !statement) throw new ConceptEditError("제목과 본문을 입력하세요.", 400);
  await assertRenders([{ label: "제목", html: title }, { label: "본문", html: statement }]);

  const chapterId = mariaChapterOf(unitId);
  const mathField = mathFieldOfUnit(unitId, unit.areas);
  const { curriculumType, schoolType } = curriculumOfUnit(unitId);
  const writtenBy = toMariaUtf8(`concept-form:${actor}`).slice(0, 255);

  // 두 DB 의 트랜잭션을 함께 열어 두고 KG 쓰기까지 성공해야 확정한다. 한쪽에만 남은 개념이 생기지 않게 하기 위해서다.
  const maria = await (deps.maria ?? getWritePool()).getConnection();
  let conceptId = 0;
  let legacyId = 0;
  let mariaCommitted = false;
  try {
    const client = await db.connect();
    try {
      await maria.query("BEGIN");
      await client.query("BEGIN");
      const [ins] = await maria.query(
        `INSERT INTO math_concepts (
           chapter_id, written_by, math_field, concept_type, curriculum_type, curriculum_year,
           raw_title, html_title, raw_statement, html_statement, school_type, is_on, updated_at
         ) VALUES (?, ?, ?, 'TERM', ?, '2022', ?, ?, ?, ?, ?, 1, NOW())`,
        [chapterId, writtenBy, mathField, curriculumType, title, title, statement, statement, schoolType]
      );
      legacyId = Number((ins as { insertId?: number }).insertId);
      if (!(legacyId > 0)) throw new Error("math_concepts 에서 새 id 를 받지 못했습니다.");
      if (chapterId) await linkChapter(maria, legacyId, chapterId);

      const kg = await client.query(
        `INSERT INTO kg.math_concepts (source_id, title, statement, html_title, html_statement, concept_type, math_field,
           curriculum_type, school_type, curriculum_year, written_by, written_at)
         VALUES ($1, $2, $3, $2, $3, 'TERM', $4, $5, $6, '2022', $7, now()) RETURNING id`,
        [legacyId, title, statement, mathField, curriculumType, schoolType, writtenBy]
      );
      conceptId = Number(kg.rows[0].id);
      await moveDirect(client, conceptId, unitId, "개념 등록", actor);

      await maria.query("COMMIT");
      mariaCommitted = true;
      await client.query("COMMIT");
    } catch (e) {
      await client.query("ROLLBACK").catch(() => {});
      if (mariaCommitted) throw new Error(`원본(math_concepts #${legacyId})은 저장됐지만 KG 반영에 실패했습니다: ${msg(e)}`);
      await maria.query("ROLLBACK").catch(() => {});
      throw e;
    } finally {
      client.release();
    }
  } finally {
    maria.release();
  }

  const done = await refreshAndLog(deps, conceptId, "created", {
    category: "concept",
    action: "create",
    summary: `개념 등록: '${stripHtml(title)}' (#${conceptId}, 원본 #${legacyId})`,
    detail: { conceptId, legacyConceptId: legacyId, unitId },
    actor,
  });
  return { ok: true, conceptId, legacyConceptId: legacyId, unitId, previousUnitId: null, kgError: null, ...done };
}

interface KgConceptRow {
  source_id: number | string | null;
  title: string;
  statement: string;
  html_title: string | null;
  html_statement: string | null;
  img_path: string | null;
  written_by: string | null;
  unit_id: string | null;
}

async function loadKgConcept(db: pg.Pool, conceptId: number): Promise<{ row: KgConceptRow; legacyId: number }> {
  const r = await db.query<KgConceptRow>(
    `SELECT c.source_id, c.title, c.statement, c.html_title, c.html_statement, c.img_path, c.written_by, e.unit_id
       FROM kg.math_concepts c
       LEFT JOIN kg.concept_unit_edges e ON e.concept_id = c.id AND e.is_primary AND e.is_active
      WHERE c.id = $1`,
    [conceptId]
  );
  const row = r.rows[0];
  if (!row) throw new ConceptEditError("개념을 찾을 수 없습니다.", 404);
  const legacyId = Number(row.source_id ?? 0);
  if (!(legacyId > 0)) throw new ConceptEditError("원본(math_concepts)이 없는 개념이라 수정할 수 없습니다.", 409);
  return { row, legacyId };
}

export async function getConceptSource(conceptId: number, deps: ConceptEditDeps = {}): Promise<ConceptSource> {
  const db = deps.db ?? pool;
  let { row, legacyId } = await loadKgConcept(db, conceptId);
  // 원본에서 먼저 고친 내용이 있으면 가져온 뒤 편집한다. 교과서 문답 개념은 KG 쪽이 기준이라 덮어쓰지 않는다.
  if (row.written_by !== TEXTBOOK_WRITER) {
    const s = await (deps.sync ?? defaultSync)(db, conceptId);
    if (s.error) throw new Error(`원본을 읽지 못했습니다: ${s.error}`);
    if (s.updated) {
      await (deps.refreshCache ?? defaultRefreshCache)(conceptId, "content");
      ({ row, legacyId } = await loadKgConcept(db, conceptId));
    }
  }
  return {
    conceptId,
    legacyConceptId: legacyId,
    title: row.title,
    statement: conceptStatementView(row.statement, row.html_statement, row.img_path).statementHtml,
    unitId: row.unit_id,
  };
}

// title·statement·unitId 는 바뀐 것만 받는다. 본문은 화면에 보이는 HTML 그대로 저장한다.
export async function updateConcept(
  input: { conceptId: number; title?: string; statement?: string; unitId?: string; actor: string },
  deps: ConceptEditDeps = {}
): Promise<ConceptSaveResponse> {
  const { conceptId, actor } = input;
  const db = deps.db ?? pool;
  const { row, legacyId } = await loadKgConcept(db, conceptId);
  const previousUnitId = row.unit_id;
  const nextUnitId = input.unitId ?? previousUnitId;
  const unitChanged = nextUnitId != null && nextUnitId !== previousUnitId;
  if (unitChanged) await findUnit(nextUnitId, deps);

  const newTitle = input.title === undefined ? null : toMariaUtf8(input.title).trim();
  const newStatement = input.statement === undefined ? null : toMariaUtf8(input.statement).trim();
  if (newTitle === "" || newStatement === "") throw new ConceptEditError("제목과 본문을 입력하세요.", 400);
  await assertRenders([{ label: "제목", html: newTitle }, { label: "본문", html: newStatement }]);

  const conn = await (deps.maria ?? getWritePool()).getConnection();
  try {
    await conn.query("BEGIN");
    // KG 값을 기준으로 네 칸을 모두 써서, 이어지는 동기화가 고치지 않은 칸을 원본의 옛 값으로 되돌리지 않게 한다
    const [upd] = await conn.query(
      `UPDATE math_concepts SET raw_title = ?, html_title = ?, raw_statement = ?, html_statement = ?, updated_at = NOW() WHERE id = ?`,
      [
        newTitle ?? row.title,
        newTitle ?? row.html_title,
        newStatement ?? row.statement,
        newStatement ?? row.html_statement,
        legacyId,
      ]
    );
    if (!(upd as { affectedRows?: number }).affectedRows) {
      throw new ConceptEditError(`원본 개념(math_concepts #${legacyId})을 찾을 수 없습니다.`, 404);
    }
    if (unitChanged) {
      const before = mariaChapterOf(previousUnitId);
      const after = mariaChapterOf(nextUnitId);
      if (before !== after) {
        if (before) {
          await conn.query(`UPDATE math_concepts SET chapter_id = NULL WHERE id = ? AND chapter_id = ?`, [legacyId, before]);
          await conn.query(`DELETE FROM math_concept_chapters WHERE concept_id = ? AND chapter_id = ?`, [legacyId, before]);
        }
        if (after) {
          await conn.query(`UPDATE math_concepts SET chapter_id = ? WHERE id = ?`, [after, legacyId]);
          await linkChapter(conn, legacyId, after);
        }
      }
    }
    await conn.query("COMMIT");
  } catch (e) {
    await conn.query("ROLLBACK").catch(() => {});
    throw e;
  } finally {
    conn.release();
  }

  let kgError: string | null = null;
  let moved = false;
  try {
    const s = await (deps.sync ?? defaultSync)(db, conceptId);
    if (s.error) throw new Error(s.error);
    if (unitChanged) {
      await (deps.moveUnit ?? defaultMoveUnit)(conceptId, nextUnitId, actor);
      moved = true;
    }
  } catch (e) {
    kgError = msg(e);
  }

  const done = await refreshAndLog(deps, conceptId, moved ? "moved" : "content", {
    category: "concept",
    action: "update",
    summary: `개념 수정: '${stripHtml(newTitle ?? row.title)}' (#${conceptId}, 원본 #${legacyId})`,
    detail: {
      conceptId,
      legacyConceptId: legacyId,
      titleChanged: newTitle != null,
      statementChanged: newStatement != null,
      ...(unitChanged ? { previousUnitId, unitId: nextUnitId } : {}),
      ...(kgError ? { kgError } : {}),
    },
    actor,
  });
  return {
    ok: true,
    conceptId,
    legacyConceptId: legacyId,
    unitId: moved ? nextUnitId : previousUnitId,
    previousUnitId,
    kgError,
    ...done,
  };
}

export interface ConceptDeleteResponse {
  ok: true;
  conceptId: number;
  legacyConceptId: number | null;
  previousSourceId: number;
  hiddenSourceId: number;
  title: string;
  affectedChapters: AffectedChapterRef[];
  cacheStatus: ConceptCacheStatus;
}

export interface ConceptDeleteDeps {
  db?: pg.Pool;
  maria?: MariaDbWritePool;
  fetchAffectedChapters?: (conceptIds: number[]) => Promise<AffectedChapterRef[]>;
  refreshDeleteCache?: (
    conceptId: number,
    affectedChapters: AffectedChapterRef[]
  ) => Promise<ConceptCacheStatus>;
  writeLog?: (entry: WorkLogEntry) => Promise<void>;
}

async function defaultRefreshDeleteCache(
  conceptId: number,
  affectedChapters: AffectedChapterRef[]
): Promise<ConceptCacheStatus> {
  const r = await propagateConceptDeleteToCache({ conceptId, affectedChapters });
  return r.mode === "targeted" && r.updatedKeys > 0 ? r.backend : "failed";
}

async function allocateHiddenSourceId(
  client: pg.PoolClient,
  previousSourceId: number
): Promise<number> {
  if (previousSourceId > 0) {
    const candidate = -previousSourceId;
    const collision = await client.query(
      `SELECT 1 FROM kg.math_concepts WHERE source_id = $1 LIMIT 1`,
      [candidate]
    );
    if (collision.rows.length === 0) return candidate;
  }
  const minRes = await client.query<{ min_id: number | string | null }>(
    `SELECT COALESCE(MIN(source_id), -150000)::int AS min_id
       FROM kg.math_concepts
      WHERE source_id BETWEEN -199999 AND -150000`
  );
  const nextId = Number(minRes.rows[0]?.min_id ?? -150000) - 1;
  if (nextId <= FIRST_SOURCE_ID) {
    throw new ConceptEditError("숨김용 source_id 공간을 할당하지 못했습니다.", 500);
  }
  return nextId;
}

/**
 * 중복 개념 제거: MariaDB `math_concepts.is_on = 0` 선반영 → PG `kg.concept_unit_edges` 비활성화 ·
 * `kg.math_concepts.source_id` 숨김 처리 · `kg.concept_unit_orders` 정리 → Redis KG 캐시 전파.
 * - 연결된 활성 예제 문제가 1개 이상이면 409 로 차단해 데이터 유실을 막는다.
 * - 원본 행은 삭제하지 않고 `kg.work_log` 에 복구용 백업을 남긴다.
 */
export async function deleteConcept(
  input: { conceptId: number; reason?: string | null; actor: string },
  deps: ConceptDeleteDeps = {}
): Promise<ConceptDeleteResponse> {
  const { conceptId, actor } = input;
  const reason = input.reason && input.reason.trim() ? input.reason.trim() : null;
  const db = deps.db ?? pool;

  const affectedChapters = await (
    deps.fetchAffectedChapters ?? fetchAffectedChaptersForConcepts
  )([conceptId]);

  const client = await db.connect();
  let previousSourceId = 0;
  let hiddenSourceId = 0;
  let cleanTitle = `개념 #${conceptId}`;
  let activeEdgeIds: number[] = [];
  let conceptBackup: Record<string, unknown> = {};
  let mariaBackup: Record<string, unknown> | null = null;
  let mariaCommitted = false;

  try {
    await client.query("BEGIN");

    const conceptRes = await client.query<Record<string, unknown>>(
      `SELECT * FROM kg.math_concepts WHERE id = $1 FOR UPDATE`,
      [conceptId]
    );
    const row = conceptRes.rows[0];
    if (!row) {
      throw new ConceptEditError("개념을 찾을 수 없습니다.", 404);
    }

    previousSourceId = Number(row.source_id ?? 0);
    if (previousSourceId <= 0 && previousSourceId > FIRST_SOURCE_ID) {
      throw new ConceptEditError("이미 제거(숨김)된 개념입니다.", 409);
    }
    cleanTitle =
      stripHtml(row.title == null ? null : String(row.title)).trim() || `개념 #${conceptId}`;
    conceptBackup = { ...row };

    // 활성 예제 연결 확인 (연결된 예제가 있으면 먼저 전이하도록 차단)
    const exRes = await client.query<{ n: number | string }>(
      `SELECT COUNT(DISTINCT pce.problem_id)::int AS n
         FROM kg.problem_concept_edges pce
         JOIN kg.problems p ON p.id = pce.problem_id AND p.is_active = true
        WHERE pce.concept_id = $1 AND pce.is_active = true`,
      [conceptId]
    );
    const activeExamples = Number(exRes.rows[0]?.n ?? 0);
    if (activeExamples > 0) {
      throw new ConceptEditError(
        `연결된 예제 문제가 ${activeExamples}개 있어 제거할 수 없습니다. 먼저 예제를 다른 개념이나 단원으로 전이한 뒤 다시 시도하세요.`,
        409
      );
    }

    const edgesRes = await client.query<{ id: number | string }>(
      `SELECT id::int AS id
         FROM kg.concept_unit_edges
        WHERE concept_id = $1 AND is_active = true
        ORDER BY id
        FOR UPDATE`,
      [conceptId]
    );
    activeEdgeIds = edgesRes.rows.map((r) => Number(r.id));

    hiddenSourceId = await allocateHiddenSourceId(client, previousSourceId);

    const runPgMutations = async () => {
      if (activeEdgeIds.length > 0) {
        await client.query(
          `UPDATE kg.concept_unit_edges
              SET is_active = false,
                  superseded_at = now(),
                  updated_at = now()
            WHERE id = ANY($1::bigint[])`,
          [activeEdgeIds]
        );
      }

      await client.query(
        `UPDATE kg.concept_unit_orders
            SET concept_ids = array_remove(concept_ids, $1::bigint),
                updated_by = $2,
                updated_at = now()
          WHERE $1::bigint = ANY(concept_ids)`,
        [conceptId, actor]
      );

      await client.query(
        `UPDATE kg.math_concepts
            SET source_id = $2,
                updated_at = now(),
                merge_notes = COALESCE(merge_notes, '[]'::jsonb) ||
                  jsonb_build_array(
                    jsonb_build_object(
                      'deleted', true,
                      'previous_source_id', $3::int,
                      'at', now(),
                      'by', $4::text,
                      'reason', $5::text
                    )
                  )
          WHERE id = $1`,
        [conceptId, hiddenSourceId, previousSourceId, actor, reason]
      );
    };

    if (previousSourceId > 0) {
      const mariaConn = await (deps.maria ?? getWritePool()).getConnection();
      try {
        await mariaConn.query("BEGIN");
        const [mcRowsRaw] = await mariaConn.query(
          `SELECT id, raw_title, is_on
             FROM math_concepts
            WHERE id = ?
            FOR UPDATE`,
          [previousSourceId]
        );
        const mcRows = Array.isArray(mcRowsRaw) ? (mcRowsRaw as Record<string, unknown>[]) : [];
        if (mcRows.length > 0) {
          mariaBackup = { ...mcRows[0] };
          await mariaConn.query(
            `UPDATE math_concepts
                SET is_on = 0, updated_at = NOW()
              WHERE id = ?`,
            [previousSourceId]
          );
        }

        await runPgMutations();

        await mariaConn.query("COMMIT");
        mariaCommitted = true;
        await client.query("COMMIT");
      } catch (e) {
        await client.query("ROLLBACK").catch(() => {});
        if (!mariaCommitted) {
          await mariaConn.query("ROLLBACK").catch(() => {});
        } else {
          throw new Error(
            `원본(math_concepts #${previousSourceId})은 비활성화됐지만 KG 반영에 실패했습니다: ${msg(e)}`
          );
        }
        throw e;
      } finally {
        mariaConn.release();
      }
    } else {
      await runPgMutations();
      await client.query("COMMIT");
    }
  } catch (e) {
    await client.query("ROLLBACK").catch(() => {});
    throw e;
  } finally {
    client.release();
  }

  let cacheStatus: ConceptCacheStatus = "failed";
  try {
    cacheStatus = await (deps.refreshDeleteCache ?? defaultRefreshDeleteCache)(
      conceptId,
      affectedChapters
    );
  } catch (e) {
    console.error("[concept-delete] 캐시 갱신 실패", e);
  }

  try {
    await (deps.writeLog ?? writeWorkLog)({
      category: "concept",
      action: "delete",
      summary: `개념 제거: '${cleanTitle}' (#${conceptId}${previousSourceId > 0 ? `, 원본 #${previousSourceId}` : ""})${
        reason ? ` — ${reason.slice(0, 80)}` : ""
      }`,
      itemCount: 1,
      detail: {
        conceptId,
        legacyConceptId: previousSourceId > 0 ? previousSourceId : null,
        previousSourceId,
        hiddenSourceId,
        reason,
        affectedChapters,
        backup: {
          concept: conceptBackup,
          activeEdgeIds,
          mariaRow: mariaBackup,
        },
      },
      actor,
    });
  } catch (e) {
    console.error("[concept-delete] 작업 이력 기록 실패", e);
  }

  return {
    ok: true,
    conceptId,
    legacyConceptId: previousSourceId > 0 ? previousSourceId : null,
    previousSourceId,
    hiddenSourceId,
    title: cleanTitle,
    affectedChapters,
    cacheStatus,
  };
}
