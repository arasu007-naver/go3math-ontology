// i2c 스키마 DDL(db/i2c-schema.sql) 적용. 여러 번 실행해도 안전.
// 사용: npm run db:i2c   (.env, .env.local 의 DATABASE_URL 또는 PG* 사용. .env.local 이 우선)
import fs from "node:fs";
import pg from "pg";

const client = new pg.Client(process.env.KG_DATABASE_URL_DEV || process.env.DATABASE_URL ? { connectionString: process.env.KG_DATABASE_URL_DEV || process.env.DATABASE_URL } : {});
await client.connect();
try {
  await client.query("BEGIN");
  await client.query(fs.readFileSync("db/i2c-schema.sql", "utf8"));
  await client.query("COMMIT");
  console.log("i2c 스키마 적용 완료.");
} catch (err) {
  await client.query("ROLLBACK");
  console.error("실패:", err.message);
  process.exitCode = 1;
} finally {
  await client.end();
}
