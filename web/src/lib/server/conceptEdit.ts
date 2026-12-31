import type pg from "pg";
import { syncConceptFromLegacy, type SyncResult } from "../c2w/server/legacySync.ts";
import { convertImportedMarkdownToMathJaxHtml } from "../importedMarkdownHtml.ts";
import type { Unit } from "../l2o/units.ts";
import type { OntologyConceptDTO } from "../mathOntology.ts";
import { validateMathJaxHtml } from "../mathjaxHtml.ts";
import { TEXTBOOK_WRITER } from "../textbookSource.ts";
import { moveDirect } from "./conceptUnitEdges.ts";
import { invalidateKgCache } from "./kgCache.ts";
import { propagateConceptSyncToCache } from "./kgCacheWarm.ts";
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
