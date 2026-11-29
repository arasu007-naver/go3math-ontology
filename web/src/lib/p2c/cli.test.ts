import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { parseCli } from "./cli.ts";

test("prod 쓰기는 --confirm-prod 없으면 exit 2", () => {
  const r = parseCli(["run", "--scope", "all", "--env", "prod", "--call-models", "--write"], {});
  assert.equal(r.ok, false);
  if (!r.ok) assert.equal(r.exit, 2);
  const ok = parseCli(["run", "--scope", "all", "--env", "prod", "--call-models", "--write", "--confirm-prod"], {});
  assert.equal(ok.ok, true);
});

test("기본은 dev, dry-run, 모델 호출 없음", () => {
  const r = parseCli(["run", "--scope", "all"], {});
  assert.ok(r.ok);
  if (r.ok) assert.deepEqual([r.opts.env, r.opts.callModels, r.opts.write], ["dev", false, false]);
});

test("인자 오류", () => {
  for (const argv of [["run"], ["run", "--scope", "ids"], ["run", "--scope", "x"], ["run", "--scope", "all", "--write"], ["report"], ["nope"], ["run", "--scope", "all", "--api-key", "k"]]) {
    const r = parseCli(argv, {});
    assert.equal(r.ok, false, argv.join(" "));
  }
  const b = parseCli(["plan", "--scope", "all"], { P2C_BUDGET_USD: "30" });
  assert.ok(b.ok && b.opts.budgetUsd === 30);
});

test("CLI: --env prod --write 만 주면 DB 연결 없이 즉시 exit 2", () => {
  const r = spawnSync(process.execPath, ["--experimental-strip-types", "scripts/p2c.ts", "run", "--scope", "all", "--env", "prod", "--call-models", "--write"], {
    env: { PATH: process.env.PATH, KG_DATABASE_URL_PROD: "postgres://u:p@127.0.0.1:1/none" } as unknown as NodeJS.ProcessEnv,
    encoding: "utf8",
    timeout: 20000,
  });
  assert.equal(r.status, 2);
  assert.match(r.stderr, /confirm-prod/);
});
