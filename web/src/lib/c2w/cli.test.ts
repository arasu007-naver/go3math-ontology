import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { parseCli } from "./cli.ts";

test("T17 --env prod --write 만 주면 exit 2 (--confirm-prod 필요)", () => {
  const r = parseCli(["script", "--ids", "1", "--env", "prod", "--call-models", "--write"], {});
  assert.ok(!r.ok && r.exit === 2);
  assert.ok(!parseCli(["script", "--ids", "1", "--env", "prod", "--confirm-prod", "--call-models"], {}).ok); // --write 없음
  assert.ok(parseCli(["script", "--ids", "1", "--env", "prod", "--call-models", "--write", "--confirm-prod"], {}).ok);
});

test("T17 CLI 프로세스: DB 에 연결하지 않고 즉시 exit 2", () => {
  const r = spawnSync(process.execPath, ["--experimental-strip-types", "scripts/c2w.ts", "script", "--ids", "1", "--env", "prod", "--call-models", "--write"], {
    env: { PATH: process.env.PATH, KG_DATABASE_URL_PROD: "postgres://u:p@127.0.0.1:1/none" } as unknown as NodeJS.ProcessEnv,
    encoding: "utf8",
    timeout: 20000,
  });
  assert.equal(r.status, 2);
  assert.match(r.stderr, /confirm-prod/);
  assert.doesNotMatch(r.stderr, /ECONNREFUSED/);
});

test("T18 기본 실행은 dev·dry-run·모델 호출 없음·쓰기 없음", () => {
  const r = parseCli(["script", "--ids", "101"], {});
  assert.ok(r.ok);
  if (r.ok) assert.deepEqual([r.opts.env, r.opts.callModels, r.opts.write, r.opts.scope], ["dev", false, false, "ids"]);
});

test("플래그 검증: --write 는 --call-models 와 함께, --approve 없음, 키 인자 없음", () => {
  for (const argv of [["script", "--ids", "1", "--write"], ["render", "--ids", "1", "--write"], ["script", "--ids", "1", "--approve"], ["script", "--ids", "1", "--api-key", "k"], ["script"], ["report"], ["nope"], ["plan", "--scope", "unit"], ["plan", "--scope", "x"], ["script", "--ids", "a"]]) {
    assert.equal(parseCli(argv, {}).ok, false, argv.join(" "));
  }
  for (const c of ["plan --scope pilot", "plan --scope all", "bundle --unit L4-H-CAL-1", "compose --ids 1 --write", "publish --ids 1 --write", "report --run x", "bible --scope pilot"]) assert.ok(parseCli(c.split(" "), {}).ok, c);
  const b = parseCli(["plan", "--scope", "all"], { C2W_BUDGET_USD: "30" });
  assert.ok(b.ok && b.opts.budgetUsd === 30);
});
