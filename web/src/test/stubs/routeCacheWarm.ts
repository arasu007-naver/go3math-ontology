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

export async function propagateConceptSyncToCache() {
  return {
    mode: "targeted" as const,
    backend: "memory" as const,
    version: 1,
    updatedKeys: 2,
    clearedSearchKeys: 0,
    affectedChapters: [],
    concept: null,
  };
}

export async function propagateUnitRenameToCache() {
  return {
    mode: "targeted" as const,
    backend: "memory" as const,
    version: 1,
    updatedKeys: 2,
    clearedSearchKeys: 0,
  };
}

export async function propagateConceptDeleteToCache() {
  return {
    mode: "targeted" as const,
    backend: "memory" as const,
    version: 1,
    updatedKeys: 2,
    clearedSearchKeys: 0,
    affectedChapters: [],
  };
}
export async function fetchAffectedChaptersForConcepts() {
  return [];
}
