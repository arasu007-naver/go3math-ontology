import assert from "node:assert/strict";
import { test } from "node:test";
import { MemoryCacheStore, createKgCache, kgCacheKeys } from "./kgCache.ts";
import {
  propagateConceptDeleteToCache,
  propagateConceptSyncToCache,
  propagateProblemTransferToCache,
  propagateUnitRenameToCache,
} from "./kgCacheWarm.ts";
import type { OntologyConceptDTO, OntologyProblemDTO } from "../mathOntology.ts";

function makeProblem(id: number): OntologyProblemDTO {
  return {
    id,
    externalId: `PROB-${id}`,
    legacyQuestionUnitId: null,
    sourceBook: "test-book",
    sectionType: "example",
    sectionLabel: "예제",
    questionFormat: "short",
    grade: "중1",
    highSchoolLink: null,
    examTag: null,
    problemNum: id,
    relationKind: "primary_concept",
    isPrimary: true,
    displayOrder: 1,
    problemHtml: `<p>problem ${id}</p>`,
    keyPointHtml: null,
    hintHtml: null,
    answerHtml: `<p>ans ${id}</p>`,
    solutionHtml: `<p>sol ${id}</p>`,
  };
}

function makeConcept(id: number, unitId: string, exampleCount: number): OntologyConceptDTO {
  return {
    id,
    sourceId: id,
    title: `개념 ${id}`,
    statementHtml: "",
    statementPreview: "",
    conceptType: null,
    schoolType: null,
    exampleCount,
    unitId,
  };
}

test("propagateProblemTransferToCache updates only affected keys in-place without bumping version", async () => {
  const store = new MemoryCacheStore();
  const cache = createKgCache(store, { keyPrefix: "test:transfer", defaultTtlSec: 0 });

  // Simulate a warmed Redis cache at version 1
  const v1 = await cache.invalidate();
  assert.equal(v1, 1);

  await cache.setBatchAtVersion(v1, [
    { logicalKey: kgCacheKeys.tree(), value: { root: "Go3 Math" }, ttlSec: 0 },
    {
      logicalKey: kgCacheKeys.chapterQuestions("L3-MID1-01"),
      value: { unitId: "L3-MID1-01", total: 10, problems: [] },
      ttlSec: 0,
    },
    {
      logicalKey: kgCacheKeys.chapterConcepts("basic", "L3-MID1-01"),
      value: { unitId: "L3-MID1-01", track: "basic", total: 1, concepts: [makeConcept(100, "L3-MID1-01", 2)] },
      ttlSec: 0,
    },
    {
      logicalKey: kgCacheKeys.chapterConcepts("high", "L4-H1-01"),
      value: { unitId: "L4-H1-01", track: "high", total: 1, concepts: [makeConcept(200, "L4-H1-01", 1)] },
      ttlSec: 0,
    },
    {
      logicalKey: kgCacheKeys.chapterConcepts("basic", "L3-MID2-01"),
      value: { unitId: "L3-MID2-01", track: "basic", total: 1, concepts: [makeConcept(300, "L3-MID2-01", 5)] },
      ttlSec: 0,
    },
    {
      logicalKey: kgCacheKeys.conceptProblems(100),
      value: { conceptId: 100, total: 2, syncedCount: 0, problems: [makeProblem(1), makeProblem(2)] },
      ttlSec: 0,
    },
    {
      logicalKey: kgCacheKeys.conceptProblems(200),
      value: { conceptId: 200, total: 1, syncedCount: 0, problems: [makeProblem(3)] },
      ttlSec: 0,
    },
    {
      logicalKey: kgCacheKeys.conceptProblems(300),
      value: { conceptId: 300, total: 1, syncedCount: 0, problems: [makeProblem(9)] },
      ttlSec: 0,
    },
    {
      logicalKey: kgCacheKeys.search("basic", 20, "개념"),
      value: { items: [{ conceptId: 100, exampleCount: 2 }] },
      ttlSec: 0,
    },
  ]);

  // Transfer problem #2 from concept 100 -> concept 200
  const prop = await propagateProblemTransferToCache(
    { fromConceptId: 100, toConceptId: 200 },
    {
      cache,
      fetchConceptProblems: async (cid) => {
        if (cid === 100) return [makeProblem(1)];
        if (cid === 200) return [makeProblem(3), makeProblem(2)];
        return [];
      },
      fetchAffectedChapters: async () => [
        { track: "basic", unitId: "L3-MID1-01" },
        { track: "high", unitId: "L4-H1-01" },
      ],
      fetchChapterConcepts: async (unitId, track) => {
        if (unitId === "L3-MID1-01" && track === "basic") return [makeConcept(100, "L3-MID1-01", 1)];
        if (unitId === "L4-H1-01" && track === "high") return [makeConcept(200, "L4-H1-01", 2)];
        return [];
      },
    }
  );

  assert.equal(prop.mode, "targeted");
  assert.equal(prop.backend, "memory");
  assert.equal(prop.version, 1);
  assert.equal(await cache.getVersion(), 1);
  assert.equal(prop.updatedKeys, 4);
  assert.equal(prop.clearedSearchKeys, 1);

  // 1. fromConceptId & toConceptId concept-problems are immediately HIT with updated lists
  const fromRes = await cache.getOrSet<{ total: number; problems: OntologyProblemDTO[] }>(
    kgCacheKeys.conceptProblems(100),
    async () => {
      throw new Error("expected cache hit for fromConceptId");
    }
  );
  assert.equal(fromRes.status, "hit");
  assert.equal(fromRes.data.total, 1);
  assert.deepEqual(fromRes.data.problems.map((p) => p.id), [1]);

  const toRes = await cache.getOrSet<{ total: number; problems: OntologyProblemDTO[] }>(
    kgCacheKeys.conceptProblems(200),
    async () => {
      throw new Error("expected cache hit for toConceptId");
    }
  );
  assert.equal(toRes.status, "hit");
  assert.equal(toRes.data.total, 2);
  assert.deepEqual(toRes.data.problems.map((p) => p.id), [3, 2]);

  // 2. Affected chapter-concepts are immediately HIT with updated exampleCount
  const fromCh = await cache.getOrSet<{ concepts: OntologyConceptDTO[] }>(
    kgCacheKeys.chapterConcepts("basic", "L3-MID1-01"),
    async () => {
      throw new Error("expected cache hit for from chapter");
    }
  );
  assert.equal(fromCh.status, "hit");
  assert.equal(fromCh.data.concepts[0].exampleCount, 1);

  const toCh = await cache.getOrSet<{ concepts: OntologyConceptDTO[] }>(
    kgCacheKeys.chapterConcepts("high", "L4-H1-01"),
    async () => {
      throw new Error("expected cache hit for to chapter");
    }
  );
  assert.equal(toCh.status, "hit");
  assert.equal(toCh.data.concepts[0].exampleCount, 2);

  // 3. Unaffected keys (tree, other chapters, chapter-questions, other concepts) remain WARM
  const treeHit = await cache.getOrSet(kgCacheKeys.tree(), async () => {
    throw new Error("tree should stay warm");
  });
  assert.equal(treeHit.status, "hit");

  const otherChHit = await cache.getOrSet(
    kgCacheKeys.chapterConcepts("basic", "L3-MID2-01"),
    async () => {
      throw new Error("unaffected chapter should stay warm");
    }
  );
  assert.equal(otherChHit.status, "hit");

  const otherCpHit = await cache.getOrSet(kgCacheKeys.conceptProblems(300), async () => {
    throw new Error("unaffected concept should stay warm");
  });
  assert.equal(otherCpHit.status, "hit");

  const cqHit = await cache.getOrSet(
    kgCacheKeys.chapterQuestions("L3-MID1-01"),
    async () => {
      throw new Error("chapter questions should stay warm");
    }
  );
  assert.equal(cqHit.status, "hit");

  // 4. Stale search cache was cleared
  const searchMiss = await cache.getOrSet(
    kgCacheKeys.search("basic", 20, "개념"),
    async () => ({ items: [{ conceptId: 100, exampleCount: 1 }] })
  );
  assert.equal(searchMiss.status, "miss");
});

test("propagateProblemTransferToCache deduplicates shared chapters for from/to concepts", async () => {
  const store = new MemoryCacheStore();
  const cache = createKgCache(store, { keyPrefix: "test:dedup", defaultTtlSec: 0 });
  await cache.invalidate();

  let chapterFetchCalls = 0;
  const prop = await propagateProblemTransferToCache(
    { fromConceptId: 10, toConceptId: 20 },
    {
      cache,
      fetchConceptProblems: async () => [],
      fetchAffectedChapters: async () => [
        { track: "basic", unitId: "L3-MID1-01" },
        { track: "basic", unitId: "L3-MID1-01" },
      ],
      fetchChapterConcepts: async () => {
        chapterFetchCalls += 1;
        return [];
      },
    }
  );

  assert.equal(chapterFetchCalls, 1);
  assert.equal(prop.affectedChapters.length, 1);
  assert.equal(prop.updatedKeys, 3); // 2 concept-problems + 1 chapter-concepts
});

test("propagateProblemTransferToCache avoids duplicate fetch and entry when fromConceptId === toConceptId", async () => {
  const store = new MemoryCacheStore();
  const cache = createKgCache(store, { keyPrefix: "test:same-concept", defaultTtlSec: 0 });
  await cache.invalidate();

  let conceptFetchCalls = 0;
  const prop = await propagateProblemTransferToCache(
    { fromConceptId: 63, toConceptId: 63 },
    {
      cache,
      fetchConceptProblems: async (cid) => {
        conceptFetchCalls += 1;
        assert.equal(cid, 63);
        return [makeProblem(101)];
      },
      fetchAffectedChapters: async (cids) => {
        assert.deepEqual(cids, [63]);
        return [{ track: "high", unitId: "L4-HCM1-01" }];
      },
      fetchChapterConcepts: async () => [makeConcept(63, "L4-HCM1-01", 1)],
    }
  );

  assert.equal(conceptFetchCalls, 1);
  assert.equal(prop.mode, "targeted");
  assert.equal(prop.backend, "memory");
  assert.equal(prop.updatedKeys, 2); // 1 concept-problems + 1 chapter-concepts
});

test("propagateProblemTransferToCache falls back to full invalidate when DB refresh fails", async () => {
  const store = new MemoryCacheStore();
  const cache = createKgCache(store, { keyPrefix: "test:fallback-inv", defaultTtlSec: 0 });
  const v1 = await cache.invalidate();
  assert.equal(v1, 1);

  const prop = await propagateProblemTransferToCache(
    { fromConceptId: 10, toConceptId: 20 },
    {
      cache,
      fetchConceptProblems: async () => {
        throw new Error("PG connection reset");
      },
      fetchAffectedChapters: async () => [],
      fetchChapterConcepts: async () => [],
    }
  );

  assert.equal(prop.mode, "invalidated");
  assert.equal(prop.backend, "memory");
  assert.equal(prop.version, 2);
  assert.equal(await cache.getVersion(), 2);
});

test("propagateConceptSyncToCache updates affected chapter-concepts in-place and returns fresh concept", async () => {
  const store = new MemoryCacheStore();
  const cache = createKgCache(store, { keyPrefix: "test:concept-sync", defaultTtlSec: 0 });
  const v1 = await cache.invalidate();
  assert.equal(v1, 1);

  await cache.setBatchAtVersion(v1, [
    { logicalKey: kgCacheKeys.tree(), value: { root: "Go3 Math" }, ttlSec: 0 },
    {
      logicalKey: kgCacheKeys.chapterConcepts("basic", "L3-MID1-01"),
      value: {
        unitId: "L3-MID1-01",
        track: "basic",
        total: 1,
        concepts: [{ ...makeConcept(100, "L3-MID1-01", 2), title: "옛 제목", statementHtml: "<p>옛 본문</p>" }],
      },
      ttlSec: 0,
    },
    {
      logicalKey: kgCacheKeys.chapterConcepts("basic", "L3-MID2-01"),
      value: { unitId: "L3-MID2-01", track: "basic", total: 1, concepts: [makeConcept(200, "L3-MID2-01", 1)] },
      ttlSec: 0,
    },
    {
      logicalKey: kgCacheKeys.search("basic", 20, "옛 제목"),
      value: { items: [{ conceptId: 100 }] },
      ttlSec: 0,
    },
  ]);

  const freshConcept: OntologyConceptDTO = {
    ...makeConcept(100, "L3-MID1-01", 2),
    title: "수정된 제목",
    statementHtml: "<p>수정된 본문</p>",
  };

  const prop = await propagateConceptSyncToCache(
    { conceptId: 100, includeProblems: false },
    {
      cache,
      fetchAffectedChapters: async () => [
        { track: "basic", unitId: "L3-MID1-01" },
        { track: "basic", unitId: "L3-MID1-01" },
      ],
      fetchChapterConcepts: async () => [freshConcept],
    }
  );

  assert.equal(prop.mode, "targeted");
  assert.equal(prop.version, 1);
  assert.equal(await cache.getVersion(), 1);
  assert.equal(prop.updatedKeys, 1);
  assert.equal(prop.clearedSearchKeys, 1);
  assert.equal(prop.concept?.title, "수정된 제목");
  assert.equal(prop.concept?.statementHtml, "<p>수정된 본문</p>");

  const chHit = await cache.getOrSet<{ concepts: OntologyConceptDTO[] }>(
    kgCacheKeys.chapterConcepts("basic", "L3-MID1-01"),
    async () => {
      throw new Error("expected updated chapter cache hit");
    }
  );
  assert.equal(chHit.status, "hit");
  assert.equal(chHit.data.concepts[0].title, "수정된 제목");

  // Unaffected keys stay warm
  const otherHit = await cache.getOrSet(
    kgCacheKeys.chapterConcepts("basic", "L3-MID2-01"),
    async () => {
      throw new Error("unaffected chapter should stay warm");
    }
  );
  assert.equal(otherHit.status, "hit");

  // Search cache cleared
  const searchMiss = await cache.getOrSet(
    kgCacheKeys.search("basic", 20, "옛 제목"),
    async () => ({ items: [] })
  );
  assert.equal(searchMiss.status, "miss");
});

test("propagateConceptSyncToCache rewrites the unit tree in place when asked", async () => {
  const cache = createKgCache(new MemoryCacheStore(), { keyPrefix: "test:concept-tree", defaultTtlSec: 0 });
  const v1 = await cache.invalidate();
  await cache.setBatchAtVersion(v1, [{ logicalKey: kgCacheKeys.tree(), value: { root: "old" }, ttlSec: 0 }]);
  const prop = await propagateConceptSyncToCache(
    { conceptId: 100, includeTree: true },
    {
      cache,
      fetchAffectedChapters: async () => [{ track: "basic", unitId: "L3-MID1-01" }],
      fetchChapterConcepts: async () => [makeConcept(100, "L3-MID1-01", 0)],
      fetchTree: async () => ({ root: "new" }) as never,
    }
  );
  assert.deepEqual([prop.mode, prop.version, prop.updatedKeys], ["targeted", v1, 2]);
  const hit = await cache.getOrSet<{ root: string }>(kgCacheKeys.tree(), async () => {
    throw new Error("expected tree cache hit");
  });
  assert.equal(hit.data.root, "new");
});

test("propagateConceptSyncToCache falls back to full invalidate on DB error", async () => {
  const store = new MemoryCacheStore();
  const cache = createKgCache(store, { keyPrefix: "test:concept-sync-err", defaultTtlSec: 0 });
  const v1 = await cache.invalidate();
  assert.equal(v1, 1);

  const prop = await propagateConceptSyncToCache(
    { conceptId: 100 },
    {
      cache,
      fetchAffectedChapters: async () => {
        throw new Error("PG error");
      },
    }
  );

  assert.equal(prop.mode, "invalidated");
  assert.equal(prop.version, 2);
  assert.equal(prop.concept, null);
});

test("propagateUnitRenameToCache updates tree and chapter-questions in place and clears search cache", async () => {
  const store = new MemoryCacheStore();
  const cache = createKgCache(store, { keyPrefix: "test:unit-rename", defaultTtlSec: 0 });
  const v1 = await cache.invalidate();
  await cache.setBatchAtVersion(v1, [
    { logicalKey: kgCacheKeys.tree(), value: { label: "old-tree" }, ttlSec: 0 },
    { logicalKey: kgCacheKeys.chapterQuestions("L3-MID3-03"), value: { unitName: "옛 단원명" }, ttlSec: 0 },
    { logicalKey: kgCacheKeys.chapterConcepts("basic", "L3-MID1-01"), value: { kept: true }, ttlSec: 0 },
    { logicalKey: kgCacheKeys.search("basic", 20, "곱셈"), value: { items: [] }, ttlSec: 0 },
  ]);

  const prop = await propagateUnitRenameToCache(
    { unitId: "L3-MID3-03" },
    {
      cache,
      fetchTree: async () => ({ label: "new-tree" }) as never,
      fetchChapterQuestions: async () => ({ unitName: "곱셈공식과 인수분해" }) as never,
    }
  );
  assert.equal(prop.mode, "targeted");
  assert.equal(prop.version, v1);
  assert.equal(prop.updatedKeys, 2);
  assert.equal(prop.clearedSearchKeys, 1);

  const treeHit = await cache.getOrSet<{ label: string }>(kgCacheKeys.tree(), async () => {
    throw new Error("expected tree hit");
  });
  assert.equal(treeHit.data.label, "new-tree");

  const cqHit = await cache.getOrSet<{ unitName: string }>(
    kgCacheKeys.chapterQuestions("L3-MID3-03"),
    async () => {
      throw new Error("expected cq hit");
    }
  );
  assert.equal(cqHit.data.unitName, "곱셈공식과 인수분해");

  const keptHit = await cache.getOrSet<{ kept: boolean }>(
    kgCacheKeys.chapterConcepts("basic", "L3-MID1-01"),
    async () => {
      throw new Error("unaffected key should remain warm");
    }
  );
  assert.equal(keptHit.data.kept, true);
});

test("propagateConceptDeleteToCache updates tree and affected chapter-concepts and clears search/problems", async () => {
  const store = new MemoryCacheStore();
  const cache = createKgCache(store, { keyPrefix: "test:concept-delete", defaultTtlSec: 0 });
  const v1 = await cache.invalidate();
  await cache.setBatchAtVersion(v1, [
    { logicalKey: kgCacheKeys.tree(), value: { count: 2 }, ttlSec: 0 },
    { logicalKey: kgCacheKeys.chapterConcepts("high", "L4-HCM1-02"), value: { concepts: [{ id: 3053 }, { id: 3054 }] }, ttlSec: 0 },
    { logicalKey: kgCacheKeys.conceptProblems(3054), value: { problems: [] }, ttlSec: 0 },
    { logicalKey: kgCacheKeys.search("high", 20, "유클리드"), value: { items: [] }, ttlSec: 0 },
  ]);

  const prop = await propagateConceptDeleteToCache(
    { conceptId: 3054, affectedChapters: [{ track: "high", unitId: "L4-HCM1-02" }] },
    {
      cache,
      fetchTree: async () => ({ count: 1 }) as never,
      fetchChapterConcepts: async () => [makeConcept(3053, "L4-HCM1-02", 2)],
    }
  );
  assert.equal(prop.mode, "targeted");
  assert.equal(prop.version, v1);
  assert.equal(prop.updatedKeys, 2);
  assert.equal(prop.clearedSearchKeys, 1);

  const chHit = await cache.getOrSet<{ concepts: OntologyConceptDTO[] }>(
    kgCacheKeys.chapterConcepts("high", "L4-HCM1-02"),
    async () => {
      throw new Error("expected updated chapter hit");
    }
  );
  assert.deepEqual(chHit.data.concepts.map((c) => c.id), [3053]);

  const probMiss = await cache.getOrSet(kgCacheKeys.conceptProblems(3054), async () => ({ fresh: true }));
  assert.equal(probMiss.status, "miss");
});
