import assert from "node:assert/strict";
import { test } from "node:test";
import { moveDirect, type Queryable } from "./conceptUnitEdges.ts";

function fake(active: Record<string, unknown>[]) {
  const log: string[] = [];
  const c: Queryable = {
    async query(sql) {
      log.push(sql.trim().split(/\s+/).slice(0, 2).join(" ") + (sql.includes("superseded_by") ? " sup" : ""));
      if (sql.startsWith("SELECT")) return { rows: active };
      if (sql.includes("INSERT")) return { rows: [{ id: 99 }] };
      return { rows: [] };
    },
  };
  return { c, log };
}

test("다른 단원으로 교체: 기존 비활성화 → INSERT 순서", async () => {
  const { c, log } = fake([{ id: 1, unit_id: "A", is_primary: true }]);
  const r = await moveDirect(c, 5, "B", null, "me");
  assert.deepEqual(r, { previousUnitId: "A", edge: "replaced" });
  assert.deepEqual(log, ["SELECT id,", "UPDATE kg.concept_unit_edges", "INSERT INTO", "UPDATE kg.concept_unit_edges sup"]);
});
test("이미 주단원이면 kept, 쓰기 없음", async () => {
  const { c, log } = fake([{ id: 1, unit_id: "A", is_primary: true }]);
  assert.deepEqual(await moveDirect(c, 5, "A", null, "me"), { previousUnitId: "A", edge: "kept" });
  assert.equal(log.length, 1);
});
test("주 엣지 없음: added / 부단원 승격", async () => {
  assert.equal((await moveDirect(fake([]).c, 5, "B", null, "me")).edge, "added");
  const { c, log } = fake([{ id: 2, unit_id: "B", is_primary: false }]);
  const r = await moveDirect(c, 5, "B", "x", "me");
  assert.equal(r.edge, "added");
  assert.ok(!log.includes("INSERT INTO"));
});
