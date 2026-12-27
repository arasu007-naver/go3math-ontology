import mysql, { type RowDataPacket } from "mysql2/promise";
import { withImageSrc } from "./legacyDb";

export type DefaultPlayScriptDTO = {
  questionUnitId: number;
  chunkCount: number;
  chunks: string[];
  source: string;
  model: string | null;
  jevIntroSplit: string | null;
  jevBreathRhythm: string | null;
  updatedAt: string | null;
};

let pool: mysql.Pool | null = null;
function db(): mysql.Pool {
  if (pool) return pool;
  const uri = process.env.MARIADB_DSN || process.env.LEGACY_MARIADB_URL;
  if (!uri) throw new Error("MARIADB_DSN 이 설정되지 않았습니다.");
  pool = mysql.createPool({
    uri,
    connectionLimit: 4,
    dateStrings: true,
    maxIdle: 0,
    idleTimeout: 30_000,
    enableKeepAlive: true,
    keepAliveInitialDelay: 10_000,
    connectTimeout: 10_000,
  });
  pool.pool.on("connection", (conn) => conn.query("SET SESSION TRANSACTION READ ONLY"));
  return pool;
}

function parseChunks(raw: unknown): string[] {
  if (Array.isArray(raw)) return raw.map((v) => String(v));
  if (typeof raw === "string") {
    try {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed.map((v) => String(v));
    } catch {
      return [];
    }
  }
  return [];
}

/**
 * MariaDB default_play_script 에서 문제풀이 진행용 호흡 단위 스크립트를 조회한다.
 * question_units.img_path 를 조인해 각 청크의 <img hwp-img-id="..."> 를 표시 가능한 URL 로 치환한다.
 */
export async function getDefaultPlayScript(
  questionUnitId: number
): Promise<DefaultPlayScriptDTO | null> {
  if (!Number.isInteger(questionUnitId) || questionUnitId <= 0) return null;

  const [rows] = await db().query<RowDataPacket[]>(
    `SELECT
       d.question_unit_id,
       d.chunk_count,
       d.chunks_json,
       d.source,
       d.model,
       d.jev_intro_split,
       d.jev_breath_rhythm,
       d.updated_at,
       q.img_path
     FROM default_play_script d
     JOIN question_units q ON q.id = d.question_unit_id
     WHERE d.question_unit_id = ?
       AND d.is_active = 1
     LIMIT 1`,
    [questionUnitId]
  );

  const row = rows[0];
  if (!row) return null;

  const imgPath = row.img_path == null ? null : String(row.img_path);
  const chunks = parseChunks(row.chunks_json).map((chunk) => withImageSrc(chunk, imgPath));

  return {
    questionUnitId: Number(row.question_unit_id),
    chunkCount: Number(row.chunk_count) || chunks.length,
    chunks,
    source: String(row.source),
    model: row.model == null ? null : String(row.model),
    jevIntroSplit: row.jev_intro_split == null ? null : String(row.jev_intro_split),
    jevBreathRhythm: row.jev_breath_rhythm == null ? null : String(row.jev_breath_rhythm),
    updatedAt: row.updated_at == null ? null : String(row.updated_at),
  };
}
