import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { parseCli } from "./cli.ts";

test("prod 쓰기는 --confirm-prod 없으면 exit 2", () => {
  const r = parseCli(["run", "--scope", "all", "--env", "prod", "--call-models", "--write"], {});
  assert.equal(r.ok, false);
  if (!r.ok) assert.equal(r.exit, 2);
  assert.equal(parseCli(["apply", "--env", "prod", "--write"], {}).ok, false);
  assert.equal(parseCli(["run", "--env", "prod", "--call-models", "--confirm-prod"], {}).ok, false); // --write 없음
  assert.equal(parseCli(["run", "--scope", "all", "--env", "prod", "--call-models", "--write", "--confirm-prod"], {}).ok, true);
  assert.equal(parseCli(["apply", "--env", "prod", "--write", "--confirm-prod"], {}).ok, true);
});

test("기본은 dev, dry-run, 모델 호출 없음, scope 는 bundled", () => {
  const r = parseCli(["run"], {});
  assert.ok(r.ok);
  if (r.ok) assert.deepEqual([r.opts.env, r.opts.callModels, r.opts.write, r.opts.scope], ["dev", false, false, "bundled"]);
});

test("--write 만 있고 --call-models 가 없으면 exit 2 (apply 제외)", () => {
  const r = parseCli(["run", "--write"], {});
  assert.ok(!r.ok && r.exit === 2);
  assert.ok(parseCli(["apply", "--write"], {}).ok);
});

test("플래그: --scope pilot|ids|all|bundled, --book, --ids, --domain, --batch, 명령 7개", () => {
  for (const s of ["pilot", "ids", "all", "bundled"]) assert.ok(parseCli(["plan", "--scope", s, ...(s === "ids" ? ["--ids", "1,2"] : [])], {}).ok, s);
  const r = parseCli(["run", "--book", "수학독본", "--domain", "external", "--ids", "3,4", "--batch", "--call-models"], {});
  assert.ok(r.ok && r.opts.book === "수학독본" && r.opts.domain === "external" && r.opts.batch && r.opts.ids.join() === "3,4");
  for (const c of ["plan", "run", "retry-pending", "judge", "report --run x", "apply", "p2c-bias --write-report"]) assert.ok(parseCli(c.split(" "), {}).ok, c);
});

test("인자 오류", () => {
  for (const argv of [["run", "--scope", "ids"], ["run", "--scope", "x"], ["run", "--domain", "x"], ["report"], ["nope"], ["run", "--api-key", "k"], ["run", "--ids", "a"]]) {
    assert.equal(parseCli(argv, {}).ok, false, argv.join(" "));
  }
  const b = parseCli(["plan"], { I2C_BUDGET_USD: "30" });
  assert.ok(b.ok && b.opts.budgetUsd === 30);
});

test("CLI: --env prod --write 만 주면 DB 연결 없이 즉시 exit 2", () => {
  const r = spawnSync(process.execPath, ["--experimental-strip-types", "scripts/i2c.ts", "run", "--env", "prod", "--call-models", "--write"], {
    env: { PATH: process.env.PATH, KG_DATABASE_URL_PROD: "postgres://u:p@127.0.0.1:1/none" } as unknown as NodeJS.ProcessEnv,
    encoding: "utf8",
    timeout: 20000,
  });
  assert.equal(r.status, 2);
  assert.match(r.stderr, /confirm-prod/);
  const w = spawnSync(process.execPath, ["--experimental-strip-types", "scripts/i2c.ts", "run", "--write"], { env: { PATH: process.env.PATH } as unknown as NodeJS.ProcessEnv, encoding: "utf8", timeout: 20000 });
  assert.equal(w.status, 2);
});

test("보안: .env 는 .gitignore 에 있고 .env.example 에는 i2c 변수 이름만(값 없이) 있다", () => {
  const root = path.resolve(import.meta.dirname, "../../..");
  const ignore = fs.readFileSync(path.join(root, ".gitignore"), "utf8").split("\n").map((l) => l.trim());
  assert.ok(ignore.some((l) => l === ".env" || l === ".env*" || l === ".env.local"));
  const ex = fs.readFileSync(path.join(root, ".env.example"), "utf8");
  for (const name of ["I2C_MAX_CANDIDATES", "I2C_CONCURRENCY_GEMINI", "I2C_CONCURRENCY_CLAUDE", "I2C_CONCURRENCY_JEV", "I2C_BUDGET_USD", "EMBEDDING_MODEL", "GEMINI_API_KEY", "ANTHROPIC_API_KEY", "JEV_API_KEY"])
    assert.match(ex, new RegExp(`^${name}=$`, "m"), name);
});
