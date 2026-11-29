import type { CallRecord, P2cStore } from "./runner.ts";
import type { ProblemResult } from "./types.ts";

// 메모리 저장소: --write 없는 실행(DB 쓰기 0건)과 테스트에서 쓴다.
export function memoryStore(): P2cStore & { calls: CallRecord[]; results: Map<number, ProblemResult> } {
  const calls: CallRecord[] = [];
  const results = new Map<number, ProblemResult>();
  return {
    calls,
    results,
    async findCall(hash) {
      const c = [...calls].reverse().find((x) => x.inputHash === hash && !x.error);
      return c ? { output: c.output, model: c.model } : null;
    },
    async saveCall(c) {
      calls.push(c);
    },
    async getResult(id) {
      return results.get(id) ?? null;
    },
    async saveResult(r) {
      const cur = results.get(r.problemId);
      if (cur && (cur.status === "overridden" || cur.status === "applied")) return;
      results.set(r.problemId, structuredClone(r));
    },
  };
}

// 읽기는 DB, 쓰기는 메모리(--call-models 만 주고 --write 는 없을 때: 기존 성공 호출은 재사용하되 DB 에 쓰지 않는다)
export function readThroughStore(db: P2cStore): P2cStore & { mem: ReturnType<typeof memoryStore> } {
  const mem = memoryStore();
  return {
    mem,
    async findCall(hash) {
      return (await mem.findCall(hash)) ?? db.findCall(hash).catch(() => null);
    },
    saveCall: (c) => mem.saveCall(c),
    async getResult(id) {
      return (await mem.getResult(id)) ?? db.getResult(id).catch(() => null);
    },
    saveResult: (r) => mem.saveResult(r),
  };
}
