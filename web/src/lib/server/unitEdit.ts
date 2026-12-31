import type pg from "pg";
import type { RowDataPacket } from "mysql2/promise";
import { pool } from "./l2oPool.ts";
import { getWritePool, toMariaUtf8, type MariaDbWritePool } from "./legacyWriteDb.ts";
import { L4_TO_MARIADB_CHAPTER, mariaChapterOf } from "./mariaUnitMapping.ts";
import { propagateUnitRenameToCache } from "./kgCacheWarm.ts";
import { writeWorkLog, type WorkLogEntry } from "./workLog.ts";
import type { ConceptCacheStatus } from "./conceptEdit.ts";

export class UnitEditError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "UnitEditError";
    this.status = status;
  }
}

export interface RenameUnitInput {
  unitId: string;
  name: string;
  actor: string;
}

export interface RenameUnitResult {
  ok: true;
  unitId: string;
  previousName: string;
  name: string;
  changed: boolean;
  mariaChapterIds: number[];
  cacheStatus: ConceptCacheStatus;
}

export interface RenameUnitDeps {
  db?: pg.Pool;
  maria?: MariaDbWritePool;
  refreshCache?: (unitId: string) => Promise<ConceptCacheStatus>;
  writeLog?: (entry: WorkLogEntry) => Promise<void>;
}

const ROMAN_PREFIX_RE = /^([ⅠⅡⅢⅣⅤⅥⅦⅧⅨⅩ]+\.\s*)/;

function isEditableChapterUnitId(unitId: string): boolean {
  if (!unitId || unitId.includes(":")) return false;
  if (/^L[12]-/.test(unitId) || unitId.startsWith("L3-STUDY-")) return false;
  return unitId.startsWith("L3-MID") || unitId.startsWith("L4-H");
}

function isExclusiveMariaChapter(unitId: string, mariaChapterId: number): boolean {
  const mappedUnits = Object.entries(L4_TO_MARIADB_CHAPTER)
    .filter(([, cid]) => cid === mariaChapterId)
    .map(([uid]) => uid);
  return mappedUnits.length === 1 && mappedUnits[0] === unitId;
}

function applyTitleWithPreservedRomanPrefix(existingTitle: string, nextName: string): string {
  if (ROMAN_PREFIX_RE.test(nextName)) return nextName.slice(0, 127);
  const m = ROMAN_PREFIX_RE.exec(existingTitle);
  const combined = m ? `${m[1]}${nextName}` : nextName;
  return combined.slice(0, 127);
}

async function defaultRefreshCache(unitId: string): Promise<ConceptCacheStatus> {
  const r = await propagateUnitRenameToCache({ unitId });
  return r.mode === "targeted" && r.updatedKeys > 0 ? r.backend : "failed";
}

/**
 * 단원명 변경: MariaDB `math_chapters`(대응 행이 있는 경우 선반영) → PG `kg.nodes.props.name` → Redis KG 캐시 전파.
 * - 기본 과정 대단원(`L3-MID*`) 및 고등 과정 대단원(`L4-H*`)만 변경할 수 있으며, 고정 노드·가상 `:extra` 단원은 거부한다.
 * - MariaDB와 PG 트랜잭션을 함께 열어 MariaDB 커밋 → PG 커밋 순서로 정합성을 지킨다.
 */
export async function renameUnit(
  input: RenameUnitInput,
  deps: RenameUnitDeps = {}
): Promise<RenameUnitResult> {
  const unitId = input.unitId.trim();
  const nextName = toMariaUtf8(input.name).trim();

  if (!isEditableChapterUnitId(unitId)) {
    throw new UnitEditError(`단원명을 변경할 수 없는 단원 ID입니다: ${unitId}`, 400);
  }
  if (!nextName) {
    throw new UnitEditError("단원명을 입력하세요.", 400);
  }
  if (nextName.length > 127) {
    throw new UnitEditError("단원명은 127자까지 입력할 수 있습니다.", 400);
  }

  const db = deps.db ?? pool;
  const mariaPool = deps.maria ?? getWritePool();

  const client = await db.connect();
  let previousName = "";
  const updatedMariaChapterIds: number[] = [];
  const mariaBackups: Array<{ id: number; previousTitle: string; newTitle: string }> = [];
  let mariaCommitted = false;

  try {
    await client.query("BEGIN");

    const nodeRes = await client.query<{ id: string; type: string; props: Record<string, unknown> }>(
      `SELECT id, type, props
         FROM kg.nodes
        WHERE id = $1
        FOR UPDATE`,
      [unitId]
    );
    const node = nodeRes.rows[0];
    if (!node || node.type !== "level") {
      throw new UnitEditError(`단원을 찾을 수 없습니다: ${unitId}`, 404);
    }

    previousName = String(node.props?.name ?? unitId).trim();
    if (previousName === nextName) {
      await client.query("ROLLBACK");
      return {
        ok: true,
        unitId,
        previousName,
        name: nextName,
        changed: false,
        mariaChapterIds: [],
        cacheStatus: "redis",
      };
    }

    // 1. MariaDB math_chapters 선반영 (1:1 매핑 단원 또는 기존 단원명과 정확히 일치하는 활성 행)
    const mariaConn = await mariaPool.getConnection();
    try {
      await mariaConn.query("BEGIN");

      const candidateIds = new Map<number, string>();
      const mappedChapterId = mariaChapterOf(unitId);
      if (mappedChapterId != null && isExclusiveMariaChapter(unitId, mappedChapterId)) {
        const [rowsRaw] = await mariaConn.query(
          `SELECT id, chapter_title
             FROM math_chapters
            WHERE id = ? AND is_on = 1
            FOR UPDATE`,
          [mappedChapterId]
        );
        const rows = Array.isArray(rowsRaw) ? (rowsRaw as RowDataPacket[]) : [];
        for (const r of rows) {
          candidateIds.set(Number(r.id), String(r.chapter_title ?? ""));
        }
      }

      const [exactRowsRaw] = await mariaConn.query(
        `SELECT id, chapter_title
           FROM math_chapters
          WHERE is_on = 1
            AND (chapter_title = ? OR chapter_title LIKE ?)
          FOR UPDATE`,
        [previousName, `%. ${previousName}`]
      );
      const exactRows = Array.isArray(exactRowsRaw) ? (exactRowsRaw as RowDataPacket[]) : [];
      for (const r of exactRows) {
        const cid = Number(r.id);
        const title = String(r.chapter_title ?? "");
        const stripped = title.replace(ROMAN_PREFIX_RE, "").trim();
        if (title === previousName || stripped === previousName) {
          candidateIds.set(cid, title);
        }
      }

      for (const [cid, existingTitle] of candidateIds.entries()) {
        const targetTitle = applyTitleWithPreservedRomanPrefix(existingTitle, nextName);
        if (targetTitle === existingTitle) continue;
        await mariaConn.query(
          `UPDATE math_chapters
              SET chapter_title = ?, updated_at = NOW()
            WHERE id = ?`,
          [targetTitle, cid]
        );
        updatedMariaChapterIds.push(cid);
        mariaBackups.push({ id: cid, previousTitle: existingTitle, newTitle: targetTitle });
      }

      // 2. PostgreSQL KG kg.nodes.props.name 갱신
      await client.query(
        `UPDATE kg.nodes
            SET props = jsonb_set(COALESCE(props, '{}'::jsonb), '{name}', to_jsonb($2::text), true),
                updated_at = now()
          WHERE id = $1`,
        [unitId, nextName]
      );

      await mariaConn.query("COMMIT");
      mariaCommitted = true;
      await client.query("COMMIT");
    } catch (e) {
      await client.query("ROLLBACK").catch(() => {});
      if (!mariaCommitted) {
        await mariaConn.query("ROLLBACK").catch(() => {});
      }
      throw e;
    } finally {
      mariaConn.release();
    }
  } catch (e) {
    await client.query("ROLLBACK").catch(() => {});
    throw e;
  } finally {
    client.release();
  }

  // 3. Redis / KG 캐시 전파
  let cacheStatus: ConceptCacheStatus = "failed";
  try {
    cacheStatus = await (deps.refreshCache ?? defaultRefreshCache)(unitId);
  } catch (e) {
    console.error("[unit-edit] 캐시 갱신 실패", e);
  }

  // 4. 작업 이력 기록 (best-effort)
  try {
    await (deps.writeLog ?? writeWorkLog)({
      category: "concept",
      action: "update",
      summary: `단원명 변경: '${previousName}' → '${nextName}' (${unitId})`,
      itemCount: 1,
      detail: {
        unitId,
        previousName,
        name: nextName,
        mariaChapterIds: updatedMariaChapterIds,
        mariaBackups,
      },
      actor: input.actor,
    });
  } catch (e) {
    console.error("[unit-edit] work_log 기록 실패", e);
  }

  return {
    ok: true,
    unitId,
    previousName,
    name: nextName,
    changed: true,
    mariaChapterIds: updatedMariaChapterIds,
    cacheStatus,
  };
}
