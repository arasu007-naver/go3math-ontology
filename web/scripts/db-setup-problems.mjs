// 중·고등 통합 문제·계층구조 1·2 KG 스키마 DDL(db/problems-schema.sql) 적용. 여러 번 실행해도 안전(멱등).
// 사용: npm run db:setup-problems   (.env, .env.local 의 DATABASE_URL 또는 PG* 사용. .env.local 이 우선)
import fs from "node:fs";
import pg from "pg";

const conn = process.env.DATABASE_URL || process.env.KG_DATABASE_URL_DEV;
const client = new pg.Client(conn ? { connectionString: conn } : {});
await client.connect();
try {
  await client.query("BEGIN");
  await client.query(fs.readFileSync(new URL("../db/problems-schema.sql", import.meta.url), "utf8"));
  await client.query("COMMIT");
  console.log("kg 문제·계층구조 1·2 스키마(problems-schema.sql) 적용 완료.");
} catch (err) {
  await client.query("ROLLBACK").catch(() => {});
  console.error("실패:", err.message);
  process.exitCode = 1;
} finally {
  await client.end();
}
