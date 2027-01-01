// 5권 교재 단원 재할당 검토 표 DDL(db/p2u-schema.sql) 적용. 여러 번 실행해도 안전(멱등).
// 사용: npm run db:p2u   (.env, .env.local 의 DATABASE_URL 또는 PG* 사용. .env.local 이 우선)
import fs from "node:fs";
import pg from "pg";
import { dbTarget } from "./lib/dbTarget.mjs";

const client = new pg.Client(process.env.DATABASE_URL ? { connectionString: process.env.DATABASE_URL } : {});
await client.connect();
try {
  console.log(`대상 DB: ${await dbTarget(client)}`);
  await client.query("BEGIN");
  await client.query(fs.readFileSync(new URL("../db/p2u-schema.sql", import.meta.url), "utf8"));
  await client.query("COMMIT");
  console.log("p2u 스키마 적용 완료.");
} catch (err) {
  await client.query("ROLLBACK").catch(() => {});
  console.error("실패:", err.message);
  process.exitCode = 1;
} finally {
  await client.end();
}
