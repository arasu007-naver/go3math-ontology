#!/usr/bin/env node
// Idempotent DDL setup for MariaDB mathdb.default_play_script
// Usage (from web/):
//   node --env-file-if-exists=.env --env-file-if-exists=.env.local scripts/db-setup-default-play-script.mjs

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const WEB_DIR = path.resolve(__dirname, "..");

const require = createRequire(path.join(WEB_DIR, "package.json"));
const mysql = require("mysql2/promise");

const dsn = process.env.MARIADB_DSN || process.env.LEGACY_MARIADB_URL;
if (!dsn) {
  console.error("MARIADB_DSN (또는 LEGACY_MARIADB_URL) 이 설정되지 않았습니다.");
  process.exit(1);
}

const sqlPath = path.join(WEB_DIR, "db", "default-play-script-mariadb.sql");
const ddl = fs.readFileSync(sqlPath, "utf8");

const conn = await mysql.createConnection({ uri: dsn, connectTimeout: 15000 });
try {
  const [[info]] = await conn.query("SELECT DATABASE() AS db, VERSION() AS ver");
  console.log(`[MariaDB] 연결: db=${info.db}, version=${info.ver}`);
  await conn.query(ddl);
  const [[created]] = await conn.query("SHOW CREATE TABLE default_play_script");
  console.log("[MariaDB] default_play_script 테이블 준비 완료:\n");
  console.log(created["Create Table"]);
} finally {
  await conn.end();
}
