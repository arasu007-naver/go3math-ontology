// md2cartoon 작업 관리의 순수 부분(DB·모델 없이 테스트 가능).
export type StorageLike = {
  put: (k: string, b: Uint8Array | string, c: string) => Promise<void>;
  get?: (k: string) => Promise<Uint8Array | null>;
  delete?: (k: string) => Promise<void>;
};

export const jobPrefix = (jobId: string) => `md2cartoon/${jobId}/`;

export function prefixStorage<T extends StorageLike>(inner: T, jobId: string) {
  const p = jobPrefix(jobId);
  return {
    put: (k: string, b: Uint8Array | string, c: string) => inner.put(p + k, b, c),
    get: (k: string) => (inner.get ? inner.get(p + k) : Promise.resolve(null)),
    delete: (k: string) => (inner.delete ? inner.delete(p + k) : Promise.resolve()),
  };
}

// 진행 중이 아닌 가장 오래된 작업부터 max 개가 되도록 지운다.
export function evictJobs(m: Map<string, { jobId: string; running: boolean; createdAt: string }>, max: number) {
  while (m.size > max) {
    const old = [...m.values()].filter((j) => !j.running).sort((a, b) => a.createdAt.localeCompare(b.createdAt))[0];
    if (!old) break;
    m.delete(old.jobId);
  }
}

// models 모드에서 estimateUsd > 0 인데 confirmedUsd 가 없거나 부족하면 확인 필요.
export const needsCostConfirm = (plan: { mode: string; estimateUsd: number }, confirmedUsd?: number) =>
  plan.mode === "models" && plan.estimateUsd > 0 && !(confirmedUsd != null && confirmedUsd >= plan.estimateUsd);

export const isSafeAssetKey = (key: string) => !key.includes("..");
