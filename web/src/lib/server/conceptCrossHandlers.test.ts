// 실행: npm run test:concept-cross
// DB 를 쓰는 승인·거절·되돌리기는 conceptCrossStore.test.ts 에서 확인한다.
import { test } from "node:test";
import assert from "node:assert/strict";
import type { CrossResult } from "./conceptCross.ts";

// 서버 모듈은 import 때 DATABASE_URL 로 Pool 을 만들므로, 실제 DB 에 닿지 못하게 먼저 바꾼다
process.env.DATABASE_URL = "postgres://127.0.0.1:1/cross_test";
const { handleDecide, handleRun, handleUndo } = await import("./conceptCrossHandlers.ts");

const read = async (res: Response) => [res.status, await res.json()];
const RESULT = { unitId: "L4-HCM2-01", pending: 2 } as CrossResult;
const listed = async () => [{ unitId: "L4-HCM2-01", path: "고등 > 공통 수학2 > 도형", concepts: 2 }];

test("실행: 목록에 있는 단원만 받고 결과를 그대로 준다", async (t) => {
  t.mock.method(console, "info", () => {});
  const ran: string[] = [];
  const deps = { units: listed, run: async (id: string) => (ran.push(id), RESULT) };
  assert.deepEqual(await read(await handleRun({ unitId: "L4-HCM2-01" }, deps)), [200, RESULT]);
  // 형식이 틀림, 대상이 아님, 대상이지만 목록에 없음
  for (const body of [null, {}, { unitId: 3 }, { unitId: "L3-MID-01" }, { unitId: "L4-HCM2-02" }]) {
    const [status, json] = await read(await handleRun(body, deps));
    assert.equal(status, 400, JSON.stringify(body));
    assert.ok(json.error);
  }
  assert.deepEqual(ran, ["L4-HCM2-01"]);
});

test("실행: 모델 실패는 502, 단원 목록을 못 읽으면 500", async (t) => {
  t.mock.method(console, "warn", () => {});
  const body = { unitId: "L4-HCM2-01" };
  const run = async () => { throw new Error("x".repeat(400)); };
  assert.deepEqual(await read(await handleRun(body, { units: listed, run })), [502, { error: "x".repeat(300) }]);
  const units = async () => { throw new Error("연결 실패"); };
  assert.deepEqual(await read(await handleRun(body, { units, run })), [500, { error: "연결 실패" }]);
});

test("승인·되돌리기: 정수·불리언이 아니면 400", async () => {
  const bad = [null, [], {}, { src: "1", dst: 2 }, { src: 1.5, dst: 2 }, { src: 0, dst: 2 }, { src: 1 }];
  for (const body of bad) {
    assert.equal((await handleDecide(body && { ...body, approve: true }, "a")).status, 400, JSON.stringify(body));
    assert.equal((await handleUndo(body)).status, 400, JSON.stringify(body));
  }
  for (const approve of [undefined, "true", 1, null]) assert.equal((await handleDecide({ src: 1, dst: 2, approve }, "a")).status, 400);
});

test("DB 오류는 500 과 error", async () => {
  const [status, json] = await read(await handleUndo({ src: 1, dst: 2 }));
  assert.equal(status, 500);
  assert.equal(typeof json.error, "string");
});
