import { GateError } from "./runner.ts";
import type { AssetRow, C2wStore, CallRecord, ConceptJob, ReviewRow, ScriptRow, WebtoonRow } from "./runner.ts";

// 메모리 저장소: --write 없는 실행(DB 쓰기 0건)과 테스트에서 쓴다.
export function memoryStore(): C2wStore & {
  jobs: Map<number, ConceptJob>; calls: CallRecord[]; scripts: ScriptRow[]; assets: AssetRow[]; reviews: ReviewRow[]; webtoons: WebtoonRow[];
} {
  const jobs = new Map<number, ConceptJob>();
  const calls: CallRecord[] = [];
  const scripts: ScriptRow[] = [];
  const assets: AssetRow[] = [];
  const reviews: ReviewRow[] = [];
  const webtoons: WebtoonRow[] = [];
  return {
    jobs, calls, scripts, assets, reviews, webtoons,
    async getJob(id) {
      const j = jobs.get(id);
      return j ? structuredClone(j) : null;
    },
    async saveJob(j) {
      jobs.set(j.conceptId, structuredClone(j));
    },
    async findCall(hash) {
      const c = [...calls].reverse().find((x) => x.inputHash === hash && !x.error);
      return c ? { output: c.output, model: c.model } : null;
    },
    async saveCall(c) {
      calls.push(structuredClone(c));
    },
    async latestScript(conceptId) {
      const s = scripts.filter((x) => x.conceptId === conceptId).sort((a, b) => b.version - a.version)[0];
      return s ? structuredClone(s) : null;
    },
    async getScript(id) {
      const s = scripts.find((x) => x.id === id);
      return s ? structuredClone(s) : null;
    },
    async insertScript(s) {
      const version = Math.max(0, ...scripts.filter((x) => x.conceptId === s.conceptId).map((x) => x.version)) + 1;
      const row: ScriptRow = { ...structuredClone(s), id: scripts.length + 1, version };
      scripts.push(row);
      return structuredClone(row);
    },
    async approveScript(id, actor) {
      const s = scripts.find((x) => x.id === id)!;
      s.approvedBy = actor;
      s.approvedAt = new Date().toISOString();
    },
    async markStale(conceptId, except) {
      let n = 0;
      for (const a of assets) {
        if (a.conceptId !== conceptId || a.scriptId === except || a.stale) continue;
        a.stale = true;
        n++;
      }
      return n;
    },
    async listAssets(scriptId) {
      return assets.filter((a) => a.scriptId === scriptId).map((a) => structuredClone(a));
    },
    async findPanelAsset(ph) {
      const a = [...assets].reverse().find((x) => x.panelHash === ph);
      return a ? structuredClone(a) : null;
    },
    async saveAsset(a) {
      const row = { ...structuredClone(a), id: assets.length + 1 };
      assets.push(row);
      return row;
    },
    async addReview(r) {
      reviews.push(structuredClone(r));
    },
    async publish(r, opts = {}) {
      const active = webtoons.find((w) => w.conceptId === r.conceptId && w.isActive);
      if (opts.expectActiveVersion !== undefined && active?.version !== opts.expectActiveVersion) throw new GateError(`게시 버전이 v${active?.version ?? "없음"} 으로 바뀌었습니다(기대 v${opts.expectActiveVersion}).`, 409);
      const version = Math.max(0, ...webtoons.filter((w) => w.conceptId === r.conceptId).map((w) => w.version)) + 1;
      const row: WebtoonRow = { ...structuredClone(r), id: webtoons.length + 1, version, isActive: true, supersededBy: null };
      for (const w of webtoons) {
        if (w.conceptId !== r.conceptId || !w.isActive) continue;
        w.isActive = false;
        w.supersededBy = row.id;
      }
      webtoons.push(row);
      return structuredClone(row);
    },
    async listWebtoons(conceptId) {
      return structuredClone(webtoons.filter((w) => w.conceptId === conceptId).sort((a, b) => b.version - a.version));
    },
  };
}

// 읽기는 DB, 쓰기는 메모리(--call-models 만 주고 --write 는 없을 때)
export function readThroughStore(db: C2wStore): C2wStore & { mem: ReturnType<typeof memoryStore> } {
  const mem = memoryStore();
  const first = async <T,>(a: Promise<T | null>, b: () => Promise<T | null>) => (await a) ?? b().catch(() => null);
  return {
    ...mem,
    mem,
    getJob: (id) => first(mem.getJob(id), () => db.getJob(id)),
    findCall: (h) => first(mem.findCall(h), () => db.findCall(h)),
    latestScript: (id) => first(mem.latestScript(id), () => db.latestScript(id)),
    getScript: (id) => first(mem.getScript(id), () => db.getScript(id)),
    findPanelAsset: (h) => first(mem.findPanelAsset(h), () => db.findPanelAsset(h)),
    listWebtoons: async (id) => {
      const m = await mem.listWebtoons(id);
      return m.length ? m : db.listWebtoons(id).catch(() => []);
    },
  };
}
