#!/usr/bin/env node
// 비용 $0 결정론적 후처리: MariaDB default_play_script 에서 미분리 도입부("~이므로", "~하면" 등)를
// enforceIntroSplits 로 강제 분리하고, 100% 원문 무손실 및 코드 검증을 통과한 행만 일괄 업데이트한다.
//
// 사용법 (web/ 디렉토리에서):
//   node scripts/postprocess-default-play-script.mjs --dry-run
//   node scripts/postprocess-default-play-script.mjs

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import {
  applyStarts,
  enforceIntroSplits,
  tokenizeSolution,
  validateSolutionChunks,
} from "./lib/solutionChunker.mjs";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const WEB_DIR = path.resolve(__dirname, "..");
const REPO_DIR = path.resolve(WEB_DIR, "..");

const require = createRequire(path.join(WEB_DIR, "package.json"));
const mysql = require("mysql2/promise");

function loadEnv() {
  for (const p of [
    path.join(WEB_DIR, ".env.local"),
    path.join(WEB_DIR, ".env"),
    path.join(REPO_DIR, ".env.local"),
    path.join(REPO_DIR, ".env"),
  ]) {
    if (!fs.existsSync(p)) continue;
    for (const rawLine of fs.readFileSync(p, "utf8").split(/\r?\n/)) {
      const line = rawLine.trim();
      if (!line || line.startsWith("#")) continue;
      const eq = line.indexOf("=");
      if (eq === -1) continue;
      const k = line.slice(0, eq).trim();
      let v = line.slice(eq + 1).trim();
      if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) {
        v = v.slice(1, -1);
      }
      if (!(k in process.env) || process.env[k] === "") process.env[k] = v;
    }
  }
}

loadEnv();
const dryRun = process.argv.includes("--dry-run");
const dsn = process.env.MARIADB_DSN || process.env.LEGACY_MARIADB_URL;
if (!dsn) throw new Error("MARIADB_DSN 이 설정되지 않았습니다.");

const conn = await mysql.createConnection({ uri: dsn, connectTimeout: 15000 });
try {
  const [rows] = await conn.query(`
    SELECT
      d.question_unit_id,
      d.raw_note_hash,
      d.source,
      d.starts_json,
      d.chunks_json,
      d.validation_ok,
      q.raw_note_statement
    FROM default_play_script d
    JOIN question_units q ON q.id = d.question_unit_id
    WHERE d.starts_json IS NOT NULL
    ORDER BY d.question_unit_id ASC
  `);

  let unchanged = 0;
  let updated = 0;
  let addedSplitsTotal = 0;
  let rejectedByValidation = 0;
  const toUpdate = [];

  for (const r of rows) {
    const id = Number(r.question_unit_id);
    const raw = String(r.raw_note_statement || "");
    const units = tokenizeSolution(raw);
    if (units.join("") !== raw) {
      rejectedByValidation++;
      continue;
    }

    const oldStarts = Array.isArray(r.starts_json) ? r.starts_json : JSON.parse(r.starts_json);
    const newStarts = enforceIntroSplits(units, oldStarts);

    if (
      newStarts.length === oldStarts.length &&
      newStarts.every((v, idx) => v === oldStarts[idx])
    ) {
      unchanged++;
      continue;
    }

    const applied = applyStarts(units, newStarts);
    if (!applied.ok || applied.chunks.join("") !== raw) {
      rejectedByValidation++;
      continue;
    }

    const newVal = validateSolutionChunks(raw, applied.chunks);
    // 기존에 ok=1 이었던 행이 후처리로 에러가 생기면 절대 반영하지 않음
    if (Number(r.validation_ok) === 1 && !newVal.ok) {
      rejectedByValidation++;
      continue;
    }

    addedSplitsTotal += newStarts.length - oldStarts.length;
    toUpdate.push({
      id,
      rawNoteHash: String(r.raw_note_hash),
      source: String(r.source),
      chunkCount: applied.chunks.length,
      chunksJson: JSON.stringify(applied.chunks),
      startsJson: JSON.stringify(applied.starts),
      validationOk: newVal.ok ? 1 : 0,
      warningsJson: newVal.warnings.length ? JSON.stringify(newVal.warnings) : null,
    });
  }

  console.log({
    mode: dryRun ? "dry-run" : "write",
    totalRows: rows.length,
    unchanged,
    toUpdate: toUpdate.length,
    addedSplitsTotal,
    rejectedByValidation,
  });

  if (!dryRun && toUpdate.length > 0) {
    // 100건씩 단일 multi-row UPSERT (WAN 왕복 최소화, 기존 model/jev_* 컬럼 그대로 유지)
    const BATCH = 100;
    for (let i = 0; i < toUpdate.length; i += BATCH) {
      const slice = toUpdate.slice(i, i + BATCH);
      const placeholders = slice.map(() => "(?, ?, ?, ?, ?, ?, ?, ?)").join(", ");
      const values = [];
      for (const item of slice) {
        values.push(
          item.id,
          item.rawNoteHash,
          item.chunkCount,
          item.chunksJson,
          item.startsJson,
          item.source,
          item.validationOk,
          item.warningsJson
        );
      }
      await conn.query(
        `INSERT INTO default_play_script (
          question_unit_id, raw_note_hash, chunk_count, chunks_json, starts_json,
          source, validation_ok, validation_warnings_json
        ) VALUES ${placeholders}
        ON DUPLICATE KEY UPDATE
          chunk_count = VALUES(chunk_count),
          chunks_json = VALUES(chunks_json),
          starts_json = VALUES(starts_json),
          validation_ok = VALUES(validation_ok),
          validation_warnings_json = VALUES(validation_warnings_json)`,
        values
      );
      updated += slice.length;
    }
    console.log(`[완료] MariaDB default_play_script ${updated}건 보정 반영 완료 (비용 $0)`);
  }
} finally {
  await conn.end();
}
