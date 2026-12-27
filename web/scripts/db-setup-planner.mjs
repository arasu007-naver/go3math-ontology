// 학습 플래너 스키마 DDL(db/planner-schema.sql) 적용. 여러 번 실행해도 안전(멱등).
// 사용: npm run db:planner   (.env, .env.local 의 DATABASE_URL 또는 PG* 사용. .env.local 이 우선)
import fs from "node:fs";
import pg from "pg";

const client = new pg.Client(process.env.DATABASE_URL ? { connectionString: process.env.DATABASE_URL } : {});
await client.connect();
try {
  await client.query("BEGIN");
  await client.query(fs.readFileSync(new URL("../db/planner-schema.sql", import.meta.url), "utf8"));
  await client.query("COMMIT");
  console.log("planner 스키마 적용 완료.");
} catch (err) {
  await client.query("ROLLBACK").catch(() => {});
  console.error("실패:", err.message);
  process.exitCode = 1;
} finally {
  await client.end();
}
