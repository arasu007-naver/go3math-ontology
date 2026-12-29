export async function propagateProblemTransferToCache() {
  return {
    mode: "targeted" as const,
    backend: "memory" as const,
    version: 1,
    updatedKeys: 2,
    clearedSearchKeys: 0,
    affectedChapters: [],
  };
}
