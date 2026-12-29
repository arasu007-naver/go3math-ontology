import mysql, { type RowDataPacket } from "mysql2/promise";

// 원본 MariaDB mathdb.math_concepts (읽기 전용). SELECT 만 하고, 연결마다 세션을 READ ONLY 로 연다.
// 이 파일 밖으로는 아래의 조회 함수만 내보낸다(쓰기 경로 없음).
const IMG_BASE = "https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer/math-files/images";

let pool: mysql.Pool | null = null;
function db() {
  if (pool) return pool;
  const uri = process.env.MARIADB_DSN;
  if (!uri) throw new Error("MARIADB_DSN 이 설정되지 않았습니다.");
  // 원격 DB 라 오래 놀던 연결이 중간(NAT·서버 wait_timeout)에서 조용히 끊기면, 그 연결로 보낸 쿼리가
  // 응답 없이 멈춰 페이지가 "Rendering…" 에서 안 넘어간다. 놀던 연결은 30초 뒤 닫고(maxIdle 0),
  // TCP keepalive 를 10초부터 보내 끊긴 연결을 빨리 알아챈다.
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

export type LegacyConcept = {
  id: number;
  title: string;
  statement: string;
  images: string[];
  schoolType: string | null;
  mathField: string | null;
  curriculumYear: string | null;
  hasHtmlStatement: boolean;
  isOn: boolean;
};

const ENTITIES: Record<string, string> = { nbsp: " ", lt: "<", gt: ">", amp: "&", quot: '"', "#39": "'" };

// HTML 태그를 걷어낸 텍스트. 블록 경계는 줄바꿈, backtick 안 수식은 그대로 둔다.
export function stripHtml(html: string | null): string {
  if (!html) return "";
  return html
    .replace(/<br\s*\/?>|<\/(div|p|li|tr)>/gi, "\n")
    .replace(/<[^>]*>/g, "")
    .replace(/&(nbsp|lt|gt|amp|quot|#39);/g, (_, e) => ENTITIES[e])
    .split("\n")
    .map((l) => l.replace(/[ \t]+/g, " ").trim())
    .filter(Boolean)
    .join("\n");
}

// 본문의 <img hwp-img-id="X"> → {IMG_BASE}/{img_path}/X.jpg
export function imagesOf(html: string | null, imgPath: string | null): string[] {
  if (!html || !imgPath) return [];
  const ids = [...html.matchAll(/hwp-img-id=\\?"([^"\\]+)/g)].map((m) => m[1]);
  return [...new Set(ids)].map((id) => `${IMG_BASE}/${imgPath}/${id}.jpg`);
}

// 원문 HTML 의 <img hwp-img-id="X"> 에 src 를 합성한다. <script> 는 제거.
export function withImageSrc(html: string | null, imgPath: string | null): string {
  if (!html) return "";
  const out = html.replace(/<script\b[\s\S]*?<\/script\s*>/gi, "");
  if (!imgPath) return out;
  return out.replace(/<img\b[^>]*>/gi, (tag) => {
    const m = /hwp-img-id=\\?"([^"\\]+)/.exec(tag);
    if (!m) return tag;
    const rest = tag
      .replace(/\s+hwp-img-id=\\?"[^"\\]*\\?"/i, "")
      .replace(/\s+src=(\\?"[^"\\]*\\?"|'[^']*'|[^\s>]+)/i, "");
    return rest.replace(/^<img\b/i, `<img src="${IMG_BASE}/${imgPath}/${m[1]}.jpg"`);
  });
}

// 개념 본문: src 가 채워진 HTML 과 이미지 URL 목록.
export function conceptStatementView(
  statement: string | null,
  htmlStatement: string | null,
  imgPath: string | null,
): { statementHtml: string; images: string[] } {
  const hasImg = (h: string | null) => !!h && /<img\b/i.test(h);
  // html_statement 가 수학독본 부록 블록만으로 시작하는 경우(suhak-dokbon-v1),
  // coo.qoolla.com 에서 수정한 raw_statement(statement) 가 이미지가 없더라도 가려지지 않도록 우선한다.
  const isStandaloneDokbon = (h: string | null) =>
    !!h && /^\s*<!--\s*suhak-dokbon-v1:start\s*-->/.test(h);
  const source = hasImg(statement)
    ? statement
    : hasImg(htmlStatement) && !(statement?.trim() && isStandaloneDokbon(htmlStatement))
      ? htmlStatement
      : statement || htmlStatement;
  const absolute = (h: string | null): string[] => {
    if (!h) return [];
    const out: string[] = [];
    for (const tag of h.match(/<img\b[^>]*>/gi) ?? []) {
      const m = /\ssrc=\\?["']?(https?:\/\/[^"'\\\s>]+)/i.exec(tag);
      if (m) out.push(m[1]);
    }
    return out;
  };
  const images = [
    ...new Set([
      ...imagesOf(statement, imgPath),
      ...imagesOf(htmlStatement, imgPath),
      ...absolute(statement),
      ...absolute(htmlStatement),
    ]),
  ];
  return { statementHtml: withImageSrc(source, imgPath), images };
}

const COLUMNS = "id, raw_title, raw_statement, html_statement, img_path, school_type, math_field, curriculum_year, is_on";

function toConcept(r: RowDataPacket): LegacyConcept {
  return {
    id: Number(r.id),
    title: stripHtml(r.raw_title),
    statement: stripHtml(r.raw_statement),
    images: imagesOf(r.raw_statement, r.img_path),
    schoolType: r.school_type ?? null,
    mathField: r.math_field ?? null,
    curriculumYear: r.curriculum_year ?? null,
    hasHtmlStatement: !!r.html_statement,
    isOn: Number(r.is_on) === 1,
  };
}

// id 오름차순 한 쪽 (좌우 정렬 기준)
export async function listConcepts(offset: number, limit: number): Promise<LegacyConcept[]> {
  const [rows] = await db().query<RowDataPacket[]>(`SELECT ${COLUMNS} FROM math_concepts ORDER BY id ASC LIMIT ? OFFSET ?`, [limit, offset]);
  return rows.map(toConcept);
}

// 중복제거 대상: is_on=1 전체
export async function listActiveConcepts(): Promise<LegacyConcept[]> {
  const [rows] = await db().query<RowDataPacket[]>(`SELECT ${COLUMNS} FROM math_concepts WHERE is_on = 1 ORDER BY id ASC`);
  return rows.map(toConcept);
}

export async function getConceptsByIds(ids: number[]): Promise<LegacyConcept[]> {
  if (ids.length === 0) return [];
  const [rows] = await db().query<RowDataPacket[]>(`SELECT ${COLUMNS} FROM math_concepts WHERE id IN (?) ORDER BY id ASC`, [ids]);
  return rows.map(toConcept);
}

// id 오름차순 목록에서 이 id 의 위치(1부터) — 특정 행이 있는 페이지 계산용
export async function positionOf(id: number): Promise<number> {
  const [rows] = await db().query<RowDataPacket[]>("SELECT COUNT(*) AS n FROM math_concepts WHERE id <= ?", [id]);
  return Number(rows[0].n);
}

export async function countConcepts(): Promise<{ total: number; excluded: number }> {
  const [rows] = await db().query<RowDataPacket[]>(
    "SELECT COUNT(*) AS total, COALESCE(SUM(is_on <> 1), 0) AS excluded FROM math_concepts"
  );
  return { total: Number(rows[0].total), excluded: Number(rows[0].excluded) };
}

// KG 기록용 원문 컬럼 (scripts/migrate-math-concepts/05-write-kg.mjs 와 같은 필드). SELECT 만.
export type LegacyRaw = {
  id: number;
  rawTitle: string;
  rawStatement: string;
  htmlTitle: string | null;
  htmlStatement: string | null;
  conceptType: string | null;
  mathField: string | null;
  curriculumType: string | null;
  schoolType: string | null;
  curriculumYear: string | null;
  difficultyLevel: number | null;
  imgPath: string | null;
  writtenBy: string | null;
  writtenAt: string | null;
  updatedAt: string | null;
};

export async function getRawConceptsByIds(ids: number[]): Promise<LegacyRaw[]> {
  if (ids.length === 0) return [];
  const [rows] = await db().query<RowDataPacket[]>(
    `SELECT id, raw_title, raw_statement, html_title, html_statement, concept_type, math_field, curriculum_type, school_type,
            curriculum_year, difficulty_level, img_path, written_by, written_at, updated_at
       FROM math_concepts WHERE id IN (?) ORDER BY id ASC`,
    [ids]
  );
  return rows.map((r) => ({
    id: Number(r.id),
    rawTitle: r.raw_title ?? "",
    rawStatement: r.raw_statement ?? "",
    htmlTitle: r.html_title ?? null,
    htmlStatement: r.html_statement ?? null,
    conceptType: r.concept_type ?? null,
    mathField: r.math_field ?? null,
    curriculumType: r.curriculum_type ?? null,
    schoolType: r.school_type ?? null,
    curriculumYear: r.curriculum_year == null ? null : String(r.curriculum_year),
    difficultyLevel: r.difficulty_level == null ? null : Number(r.difficulty_level),
    imgPath: r.img_path ?? null,
    writtenBy: r.written_by ?? null,
    writtenAt: r.written_at ?? null,
    updatedAt: r.updated_at ?? null,
  }));
}

// 제외(is_on=0) 개념 전부 — 검토 보기 '제외'
export async function listExcludedConcepts(): Promise<LegacyConcept[]> {
  const [rows] = await db().query<RowDataPacket[]>(`SELECT ${COLUMNS} FROM math_concepts WHERE is_on <> 1 ORDER BY id ASC`);
  return rows.map(toConcept);
}

// 기준선 로그용 건수 (SELECT 만)
export async function countLegacyForBaseline(): Promise<{ mathConceptsTotal: number; mathConceptsActive: number; questionsUnitsTotal: number }> {
  const [c] = await db().query<RowDataPacket[]>("SELECT COUNT(*) AS total, COALESCE(SUM(is_on = 1), 0) AS active FROM math_concepts");
  const [q] = await db().query<RowDataPacket[]>("SELECT COUNT(*) AS total FROM questions_units");
  return { mathConceptsTotal: Number(c[0].total), mathConceptsActive: Number(c[0].active), questionsUnitsTotal: Number(q[0].total) };
}
