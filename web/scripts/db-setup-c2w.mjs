// c2w 스키마 DDL(db/c2w-schema.sql) 적용. 여러 번 실행해도 안전. dev 전용(KG_DATABASE_URL_DEV 또는 DATABASE_URL/PG*).
// 사용: npm run db:c2w            작업 스키마 c2w + kg.concept_webtoons
//       npm run db:c2w -- --worklog   kg.work_log.category 에 'webtoon' 추가(D11)까지
import fs from "node:fs";
import pg from "pg";

const url = process.env.KG_DATABASE_URL_DEV || process.env.DATABASE_URL;
const client = new pg.Client(url ? { connectionString: url } : {});
await client.connect();
try {
  await client.query("BEGIN");
  await client.query(fs.readFileSync("db/c2w-schema.sql", "utf8"));
  if (process.argv.includes("--worklog")) await client.query(fs.readFileSync("db/c2w-worklog.sql", "utf8"));
  await client.query("COMMIT");
  console.log(`c2w 스키마 적용 완료${process.argv.includes("--worklog") ? " (work_log webtoon 포함)" : ""}.`);
} catch (err) {
  await client.query("ROLLBACK");
  console.error("실패:", err.message);
  process.exitCode = 1;
} finally {
  await client.end();
}
