// 원본 MariaDB 에 없는 개념(수리논술 등)을 kg.math_concepts 에 직접 넣는다.
// 데이터: {"judgedBy", "concepts": [{key, sourceId(음수), unit, conceptType, title, statement, prereqs: [기존 개념 id], after: [같은 파일 key]}]}
//   개념: source_id 로 upsert (제목·본문·유형 갱신)
//   단원: 활성 primary 엣지를 unit 으로 맞춘다. 다른 단원이 활성 primary 면 비활성화(이력 보존)하고 새로 넣는다.
//   선수: kg.concept_prerequisites 에 없는 것만 더한다(지우지 않는다).
// 기본은 DRY RUN(트랜잭션 안에서 해 보고 ROLLBACK). --write 를 주어야 커밋한다.
// 사용: node scripts/db-import-concepts.mjs db/concepts-essay.json [--write]   (npm run db:import-essay-concepts -- --write)
import fs from "node:fs";
import pg from "pg";
import { refreshKgCache } from "./lib/refreshKgCache.mjs";

const file = process.argv[2];
const write = process.argv.includes("--write");
if (!file) throw new Error("데이터 파일 경로가 필요합니다 (예: db/concepts-essay.json)");
const { judgedBy, concepts } = JSON.parse(fs.readFileSync(file, "utf8"));
if (!judgedBy) throw new Error("judgedBy 가 필요합니다");

const keys = new Set();
for (const c of concepts) {
  if (!c.key || keys.has(c.key)) throw new Error(`key 가 없거나 겹칩니다: ${c.key}`);
  keys.add(c.key);
  if (!Number.isInteger(c.sourceId) || c.sourceId >= 0) throw new Error(`sourceId 는 음수 정수여야 합니다 (원본과 겹치지 않게): ${c.key}`);
  if (!c.title?.trim() || !c.unit) throw new Error(`title·unit 이 필요합니다: ${c.key}`);
}
for (const c of concepts) for (const a of c.after ?? []) if (!keys.has(a)) throw new Error(`after 의 key 가 없습니다: ${c.key} ← ${a}`);

const client = new pg.Client(process.env.DATABASE_URL ? { connectionString: process.env.DATABASE_URL } : {});
await client.connect();
try {
  await client.query("BEGIN");
  const units = [...new Set(concepts.map((c) => c.unit))];
  const found = (await client.query(`SELECT id FROM kg.nodes WHERE id = ANY($1)`, [units])).rows.map((r) => r.id);
  const missingUnits = units.filter((u) => !found.includes(u));
  if (missingUnits.length) throw new Error(`단원 노드가 없습니다(먼저 level 을 넣으세요): ${missingUnits.join(", ")}`);
  const pre = [...new Set(concepts.flatMap((c) => c.prereqs ?? []))];
  const known = new Set((await client.query(`SELECT id::text FROM kg.math_concepts WHERE id = ANY($1::bigint[])`, [pre])).rows.map((r) => r.id));
  const missingPre = pre.filter((p) => !known.has(String(p)));
  if (missingPre.length) throw new Error(`선수 개념 id 가 KG 에 없습니다: ${missingPre.join(", ")}`);

  const idOf = new Map();
  let created = 0, updated = 0, edges = 0, moved = 0, prereqs = 0;
  for (const c of concepts) {
    const r = await client.query(
      `INSERT INTO kg.math_concepts (source_id, title, statement, concept_type, written_by, written_at)
       VALUES ($1, $2, $3, $4, $5, now())
       ON CONFLICT (source_id) DO UPDATE SET title = EXCLUDED.title, statement = EXCLUDED.statement, concept_type = EXCLUDED.concept_type, updated_at = now()
       RETURNING id::text, (xmax = 0) AS inserted`,
      [c.sourceId, c.title, c.statement ?? "", c.conceptType ?? null, judgedBy]
    );
    const id = r.rows[0].id;
    idOf.set(c.key, id);
    if (r.rows[0].inserted) created++;
    else updated++;

    const cur = (await client.query(`SELECT id, unit_id FROM kg.concept_unit_edges WHERE concept_id = $1 AND is_primary AND is_active`, [id])).rows[0];
    if (cur?.unit_id === c.unit) continue;
    if (cur) {
      await client.query(`UPDATE kg.concept_unit_edges SET is_active = false, superseded_at = now(), updated_at = now() WHERE id = $1`, [cur.id]);
      moved++;
    }
    const next = (
      await client.query(
        `INSERT INTO kg.concept_unit_edges (concept_id, unit_id, is_primary, judged_by, rationale) VALUES ($1, $2, true, $3, $4) RETURNING id`,
        [id, c.unit, judgedBy, `${file} 시드`]
      )
    ).rows[0].id;
    if (cur) await client.query(`UPDATE kg.concept_unit_edges SET superseded_by = $2 WHERE id = $1`, [cur.id, next]);
    edges++;
  }
  for (const c of concepts) {
    const dst = idOf.get(c.key);
    const srcs = [...(c.prereqs ?? []).map(String), ...(c.after ?? []).map((k) => idOf.get(k))];
    for (const src of srcs) {
      const r = await client.query(
        `INSERT INTO kg.concept_prerequisites (src_concept_id, dst_concept_id, judged_by) VALUES ($1, $2, $3) ON CONFLICT DO NOTHING`,
        [src, dst, judgedBy]
      );
      prereqs += r.rowCount;
    }
  }
  await client.query(write ? "COMMIT" : "ROLLBACK");
  if (write) await refreshKgCache();
  console.log(
    `${write ? "" : "[DRY RUN, 되돌림] "}${file}: 개념 ${concepts.length}개 (새로 ${created}, 갱신 ${updated}), 단원 엣지 새로 ${edges}개 (옮김 ${moved}), 선수 관계 새로 ${prereqs}개`
  );
} catch (err) {
  await client.query("ROLLBACK").catch(() => {});
  console.error("실패:", err.message);
  process.exitCode = 1;
} finally {
  await client.end();
}
