import { withReadOnly } from "../graphDb.ts";
import {
  BASIC_SUBJECTS,
  EXTRA_CHAPTER_NAME,
  TRACK_META,
  makeExtraUnitId,
  type ChapterQuestionsResponse,
  type OntologyConceptDTO,
  type OntologyProblemDTO,
  type OntologyTreeResponse,
} from "../mathOntology.ts";
import {
  basicConceptExclusionSql,
  getChapterConcepts,
  getChapterQuestions,
  getMathOntologyTree,
  normalizeConceptRow,
  normalizeProblemRow,
  shownConceptSql,
  type RawConceptRow,
  type RawProblemRow,
} from "./mathOntologyQueries.ts";
import {
  getKgCache,
  kgCacheKeys,
  type KgCacheBackend,
  type KgCacheInstance,
} from "./kgCache.ts";

export interface KgCacheWarmCounts {
  tree: number;
  chapterConcepts: number;
  chapterQuestions: number;
  conceptProblems: number;
  totalKeys: number;
}

export interface KgCacheWarmResult {
  ok: true;
  backend: KgCacheBackend;
  redisReachable: boolean;
  version: number;
  warmedAt: string;
  durationMs: number;
  ttlSec: number;
  prunedKeys: number;
  counts: KgCacheWarmCounts;
}

export interface KgCacheStatusResponse {
  backend: KgCacheBackend;
  redisReachable: boolean;
  pingLatencyMs: number;
  pingError?: string;
  version: number;
  lastWarm: KgCacheWarmResult | null;
}

const WARM_META_KEY = "last-warm";
// Redis TTL 없이 영구 저장하고, 'Cache KG' 클릭 시 동일 버전 키를 덮어쓴다.
const NO_TTL_SEC = 0;

type BulkChapterConceptRow = RawConceptRow & {
  track_id: "basic" | "high";
  unit_key: string;
};

type BulkChapterProblemRow = RawProblemRow & {
  unit_key: string;
};

type BulkConceptProblemRow = RawProblemRow & {
  concept_id: number;
};

async function fetchBulkOntologyPayloads(tree: OntologyTreeResponse): Promise<{
  chapterConcepts: { track: "basic" | "high"; unitId: string; concepts: OntologyConceptDTO[] }[];
  chapterQuestions: ChapterQuestionsResponse[];
  conceptProblems: { conceptId: number; problems: OntologyProblemDTO[] }[];
}> {
  const basicSubjectIds = BASIC_SUBJECTS.map((s) => s.id);

  // Build metadata map for every chapter in the tree
  const chapterMetaMap = new Map<
    string,
    {
      unitId: string;
      unitName: string;
      trackId: "basic" | "high";
      trackName: string;
      subjectId: string;
      subjectName: string;
      grade: number | null;
    }
  >();

  for (const track of tree.tracks) {
    for (const subj of track.subjects) {
      for (const ch of subj.chapters) {
        chapterMetaMap.set(ch.unitId, {
          unitId: ch.unitId,
          unitName: ch.isExtra ? EXTRA_CHAPTER_NAME : ch.name,
          trackId: track.id,
          trackName: TRACK_META[track.id].name,
          subjectId: subj.id,
          subjectName: subj.name,
          grade: ch.grade,
        });
      }
    }
  }

  return withReadOnly(async (c) => {
    // 1. Bulk fetch ALL basic + extra + high chapter concepts in ONE query
    const conceptRows = (
      await c.query<BulkChapterConceptRow>(
        `WITH prob_counts AS (
           SELECT pce.concept_id, COUNT(DISTINCT pce.problem_id)::int AS cnt
             FROM kg.problem_concept_edges pce
             JOIN kg.problems p ON p.id = pce.problem_id AND p.is_active = true
            WHERE pce.is_active = true
            GROUP BY pce.concept_id
         ),
         basic_mid AS (
           SELECT 'basic'::text AS track_id,
                  ce.unit_id AS unit_key,
                  mc.id::int AS id,
                  mc.source_id,
                  mc.title,
                  mc.statement,
                  mc.html_statement,
                  mc.img_path,
                  mc.concept_type,
                  mc.school_type,
                  COALESCE(pc.cnt, 0)::int AS example_count,
                  ce.is_primary
             FROM kg.concept_unit_edges ce
             JOIN kg.math_concepts mc ON mc.id = ce.concept_id
             LEFT JOIN prob_counts pc ON pc.concept_id = mc.id
            WHERE ce.is_active = true
              AND ce.unit_id LIKE 'L3-MID%'
              AND ${shownConceptSql("mc.")}
              AND ${basicConceptExclusionSql("mc.")}
         ),
         basic_extra AS (
           SELECT 'basic'::text AS track_id,
                  (ce.unit_id || ':extra') AS unit_key,
                  mc.id::int AS id,
                  mc.source_id,
                  mc.title,
                  mc.statement,
                  mc.html_statement,
                  mc.img_path,
                  mc.concept_type,
                  mc.school_type,
                  COALESCE(pc.cnt, 0)::int AS example_count,
                  ce.is_primary
             FROM kg.concept_unit_edges ce
             JOIN kg.math_concepts mc ON mc.id = ce.concept_id
             LEFT JOIN prob_counts pc ON pc.concept_id = mc.id
            WHERE ce.is_active = true
              AND ce.unit_id = ANY($1::text[])
              AND ${shownConceptSql("mc.")}
              AND ${basicConceptExclusionSql("mc.")}
              AND NOT EXISTS (
                SELECT 1
                  FROM kg.concept_unit_edges mce
                 WHERE mce.concept_id = mc.id
                   AND mce.is_active = true
                   AND mce.unit_id LIKE 'L3-MID%'
              )
         ),
         high_ch AS (
           SELECT 'high'::text AS track_id,
                  ce.unit_id AS unit_key,
                  mc.id::int AS id,
                  mc.source_id,
                  mc.title,
                  mc.statement,
                  mc.html_statement,
                  mc.img_path,
                  mc.concept_type,
                  mc.school_type,
                  COALESCE(pc.cnt, 0)::int AS example_count,
                  ce.is_primary
             FROM kg.concept_unit_edges ce
             JOIN kg.math_concepts mc ON mc.id = ce.concept_id
             LEFT JOIN prob_counts pc ON pc.concept_id = mc.id
            WHERE ce.is_active = true
              AND ce.unit_id LIKE 'L4-H%'
              AND ${shownConceptSql("mc.")}
         )
         SELECT track_id, unit_key, id, source_id, title, statement, html_statement,
                img_path, concept_type, school_type, example_count
           FROM (
             SELECT * FROM basic_mid
             UNION ALL
             SELECT * FROM basic_extra
             UNION ALL
             SELECT * FROM high_ch
           ) u
          ORDER BY track_id, unit_key, is_primary DESC, id ASC`,
        [basicSubjectIds]
      )
    ).rows;

    // 2. Bulk fetch ALL chapter questions (L3-MID*, L1-*:extra, L4-H*) in ONE query
    const chapterProblemRows = (
      await c.query<BulkChapterProblemRow>(
        `WITH raw_edges AS (
           SELECT pue.unit_id AS unit_key,
                  pue.problem_id,
                  pue.relation_kind,
                  pue.display_order,
                  pue.id AS edge_id
             FROM kg.problem_unit_edges pue
            WHERE pue.is_active = true
              AND (pue.unit_id LIKE 'L3-MID%' OR pue.unit_id LIKE 'L4-H%')
           UNION ALL
           SELECT (pue.unit_id || ':extra') AS unit_key,
                  pue.problem_id,
                  pue.relation_kind,
                  pue.display_order,
                  pue.id AS edge_id
             FROM kg.problem_unit_edges pue
            WHERE pue.is_active = true
              AND pue.unit_id = ANY($1::text[])
              AND NOT EXISTS (
                SELECT 1
                  FROM kg.problem_unit_edges mpue
                 WHERE mpue.problem_id = pue.problem_id
                   AND mpue.is_active = true
                   AND mpue.unit_id LIKE 'L3-MID%'
              )
         ),
         dedup AS (
           SELECT DISTINCT ON (re.unit_key, p.id)
                  re.unit_key,
                  p.id::int AS id,
                  p.external_id,
                  p.legacy_question_unit_id::int AS legacy_question_unit_id,
                  p.source_book,
                  p.section_type,
                  p.section_label,
                  p.question_format,
                  p.grade,
                  p.high_school_link,
                  p.exam_tag,
                  p.problem_num,
                  re.relation_kind,
                  true AS is_primary,
                  re.display_order,
                  COALESCE(NULLIF(p.problem_html, ''), p.problem_md) AS problem_html,
                  COALESCE(NULLIF(p.key_point_html, ''), p.key_point) AS key_point_html,
                  COALESCE(NULLIF(p.hint_html, ''), p.hint) AS hint_html,
                  COALESCE(NULLIF(p.answer_html, ''), p.answer_md) AS answer_html,
                  COALESCE(NULLIF(p.solution_html, ''), p.solution_md) AS solution_html
             FROM raw_edges re
             JOIN kg.problems p ON p.id = re.problem_id AND p.is_active = true
            ORDER BY re.unit_key, p.id, re.display_order ASC, re.edge_id ASC
         )
         SELECT *
           FROM dedup
          ORDER BY unit_key, display_order ASC, problem_num ASC NULLS LAST, id ASC`,
        [basicSubjectIds]
      )
    ).rows;

    // 3. Bulk fetch ALL concept example problems in ONE query
    const conceptProblemRows = (
      await c.query<BulkConceptProblemRow>(
        `SELECT pce.concept_id::int AS concept_id,
                p.id::int AS id,
                p.external_id,
                p.legacy_question_unit_id::int AS legacy_question_unit_id,
                p.source_book,
                p.section_type,
                p.section_label,
                p.question_format,
                p.grade,
                p.high_school_link,
                p.exam_tag,
                p.problem_num,
                pce.relation_kind,
                pce.is_primary,
                pce.display_order,
                COALESCE(NULLIF(p.problem_html, ''), p.problem_md) AS problem_html,
                COALESCE(NULLIF(p.key_point_html, ''), p.key_point) AS key_point_html,
                COALESCE(NULLIF(p.hint_html, ''), p.hint) AS hint_html,
                COALESCE(NULLIF(p.answer_html, ''), p.answer_md) AS answer_html,
                COALESCE(NULLIF(p.solution_html, ''), p.solution_md) AS solution_html
           FROM kg.problem_concept_edges pce
           JOIN kg.problems p ON p.id = pce.problem_id AND p.is_active = true
          WHERE pce.is_active = true
          ORDER BY pce.concept_id ASC, pce.is_primary DESC, pce.display_order ASC, p.id ASC`
      )
    ).rows;

    // Group chapter concepts (include empty chapters from tree so even 0-concept chapters hit cache!)
    const conceptsByChapter = new Map<string, { track: "basic" | "high"; unitId: string; seen: Set<number>; list: OntologyConceptDTO[] }>();
    for (const meta of chapterMetaMap.values()) {
      conceptsByChapter.set(`${meta.trackId}:${meta.unitId}`, {
        track: meta.trackId,
        unitId: meta.unitId,
        seen: new Set(),
        list: [],
      });
    }
    const allConceptIds = new Set<number>();
    for (const r of conceptRows) {
      const key = `${r.track_id}:${r.unit_key}`;
      let bucket = conceptsByChapter.get(key);
      if (!bucket) {
        bucket = { track: r.track_id, unitId: r.unit_key, seen: new Set(), list: [] };
        conceptsByChapter.set(key, bucket);
      }
      const cid = Number(r.id);
      allConceptIds.add(cid);
      if (bucket.seen.has(cid)) continue;
      bucket.seen.add(cid);
      bucket.list.push(normalizeConceptRow(r, r.unit_key));
    }

    // Group chapter questions
    const problemsByChapter = new Map<string, OntologyProblemDTO[]>();
    for (const unitId of chapterMetaMap.keys()) {
      problemsByChapter.set(unitId, []);
    }
    for (const r of chapterProblemRows) {
      const list = problemsByChapter.get(r.unit_key);
      if (list) {
        list.push(normalizeProblemRow(r));
      }
    }

    const chapterQuestions: ChapterQuestionsResponse[] = [];
    for (const [unitId, meta] of chapterMetaMap.entries()) {
      const problems = problemsByChapter.get(unitId) ?? [];
      chapterQuestions.push({
        ...meta,
        total: problems.length,
        syncedCount: 0,
        problems,
      });
    }

    // Group concept problems (include all concepts in tree, even those with 0 examples)
    const problemsByConcept = new Map<number, OntologyProblemDTO[]>();
    for (const cid of allConceptIds) {
      problemsByConcept.set(cid, []);
    }
    for (const r of conceptProblemRows) {
      const cid = Number(r.concept_id);
      let list = problemsByConcept.get(cid);
      if (!list) {
        list = [];
        problemsByConcept.set(cid, list);
      }
      list.push(normalizeProblemRow(r));
    }

    const chapterConcepts = [...conceptsByChapter.values()].map((b) => ({
      track: b.track,
      unitId: b.unitId,
      concepts: b.list,
    }));

    const conceptProblems = [...problemsByConcept.entries()].map(([conceptId, problems]) => ({
      conceptId,
      problems,
    }));

    // Ensure every basic subject extra unit referenced in tree is accounted for
    void makeExtraUnitId;

    return { chapterConcepts, chapterQuestions, conceptProblems };
  });
}

export async function warmKgCache(): Promise<KgCacheWarmResult> {
  const started = performance.now();
  const cache = getKgCache();
  const ping = await cache.ping();
  const ttlSec = NO_TTL_SEC;

  // 1. Reuse active version (or initialize to 1) so Cache KG overwrites keys in-place without TTL.
  //    Read it before the PG fetch: if the graph changes meanwhile, the bumped version must not receive this older snapshot.
  let version = await cache.getVersion();
  if (version <= 0) {
    version = await cache.invalidate();
  }

  // 2. Fetch tree & bulk payloads from PG
  const tree = await getMathOntologyTree();
  const { chapterConcepts, chapterQuestions, conceptProblems } =
    await fetchBulkOntologyPayloads(tree);

  // 3. Overwrite every ontology key via Redis pipeline (no TTL / EX omitted)
  const entries: { logicalKey: string; value: unknown; ttlSec: number }[] = [
    {
      logicalKey: kgCacheKeys.tree(),
      value: tree,
      ttlSec,
    },
    ...chapterConcepts.map((item) => ({
      logicalKey: kgCacheKeys.chapterConcepts(item.track, item.unitId),
      value: {
        unitId: item.unitId,
        track: item.track,
        total: item.concepts.length,
        concepts: item.concepts,
      },
      ttlSec,
    })),
    ...chapterQuestions.map((cq) => ({
      logicalKey: kgCacheKeys.chapterQuestions(cq.unitId),
      value: cq,
      ttlSec,
    })),
    ...conceptProblems.map((cp) => ({
      logicalKey: kgCacheKeys.conceptProblems(cp.conceptId),
      value: {
        conceptId: cp.conceptId,
        total: cp.problems.length,
        syncedCount: 0,
        problems: cp.problems,
      },
      ttlSec,
    })),
  ];

  const { written, backend } = await cache.setBatchAtVersion(version, entries);

  // 4. Remove stale/orphan keys (previous versions, old search caches, removed concepts/chapters)
  const prunedKeys = await cache.pruneStaleKeys(
    version,
    entries.map((e) => e.logicalKey)
  );

  const result: KgCacheWarmResult = {
    ok: true,
    backend,
    redisReachable: ping.ok && ping.backend === "redis",
    version,
    warmedAt: new Date().toISOString(),
    durationMs: Math.round(performance.now() - started),
    ttlSec,
    prunedKeys,
    counts: {
      tree: 1,
      chapterConcepts: chapterConcepts.length,
      chapterQuestions: chapterQuestions.length,
      conceptProblems: conceptProblems.length,
      totalKeys: written,
    },
  };

  await cache.setMeta(WARM_META_KEY, result, NO_TTL_SEC);
  return result;
}

export async function getKgCacheStatus(): Promise<KgCacheStatusResponse> {
  const cache = getKgCache();
  const [ping, version, lastWarm] = await Promise.all([
    cache.ping(),
    cache.getVersion(),
    cache.getMeta<KgCacheWarmResult>(WARM_META_KEY),
  ]);
  return {
    backend: cache.backend,
    redisReachable: ping.ok && ping.backend === "redis",
    pingLatencyMs: ping.latencyMs,
    pingError: ping.error,
    version,
    lastWarm,
  };
}

export interface AffectedChapterRef {
  track: "basic" | "high";
  unitId: string;
}

export interface ProblemTransferCacheInput {
  fromConceptId: number;
  toConceptId: number;
}

export interface ProblemTransferCacheResult {
  mode: "targeted" | "invalidated";
  backend: KgCacheBackend;
  version: number;
  updatedKeys: number;
  clearedSearchKeys: number;
  affectedChapters: AffectedChapterRef[];
}

export interface ProblemTransferCacheDeps {
  cache?: KgCacheInstance;
  fetchConceptProblems?: (conceptId: number) => Promise<OntologyProblemDTO[]>;
  fetchAffectedChapters?: (conceptIds: number[]) => Promise<AffectedChapterRef[]>;
  fetchChapterConcepts?: (
    unitId: string,
    track: "basic" | "high"
  ) => Promise<OntologyConceptDTO[]>;
}

async function fetchConceptProblemsForCache(
  conceptId: number
): Promise<OntologyProblemDTO[]> {
  return withReadOnly(async (c) => {
    const rows = (
      await c.query<RawProblemRow>(
        `SELECT p.id::int AS id,
                p.external_id,
                p.legacy_question_unit_id::int AS legacy_question_unit_id,
                p.source_book,
                p.section_type,
                p.section_label,
                p.question_format,
                p.grade,
                p.high_school_link,
                p.exam_tag,
                p.problem_num,
                pce.relation_kind,
                pce.is_primary,
                pce.display_order,
                COALESCE(NULLIF(p.problem_html, ''), p.problem_md) AS problem_html,
                COALESCE(NULLIF(p.key_point_html, ''), p.key_point) AS key_point_html,
                COALESCE(NULLIF(p.hint_html, ''), p.hint) AS hint_html,
                COALESCE(NULLIF(p.answer_html, ''), p.answer_md) AS answer_html,
                COALESCE(NULLIF(p.solution_html, ''), p.solution_md) AS solution_html
           FROM kg.problem_concept_edges pce
           JOIN kg.problems p ON p.id = pce.problem_id AND p.is_active = true
          WHERE pce.concept_id = $1 AND pce.is_active = true
          ORDER BY pce.is_primary DESC, pce.display_order ASC, p.id ASC`,
        [conceptId]
      )
    ).rows;
    return rows.map(normalizeProblemRow);
  });
}

export async function fetchAffectedChaptersForConcepts(
  conceptIds: number[]
): Promise<AffectedChapterRef[]> {
  if (conceptIds.length === 0) return [];
  const basicSubjectIds = BASIC_SUBJECTS.map((s) => s.id);
  return withReadOnly(async (c) => {
    const rows = (
      await c.query<{ track: "basic" | "high"; unit_id: string }>(
        `WITH basic_mid AS (
           SELECT DISTINCT 'basic'::text AS track, ce.unit_id AS unit_id
             FROM kg.concept_unit_edges ce
             JOIN kg.math_concepts mc ON mc.id = ce.concept_id
            WHERE ce.is_active = true
              AND mc.id = ANY($1::bigint[])
              AND ce.unit_id LIKE 'L3-MID%'
              AND ${shownConceptSql("mc.")}
              AND ${basicConceptExclusionSql("mc.")}
         ),
         basic_extra AS (
           SELECT DISTINCT 'basic'::text AS track, (ce.unit_id || ':extra') AS unit_id
             FROM kg.concept_unit_edges ce
             JOIN kg.math_concepts mc ON mc.id = ce.concept_id
            WHERE ce.is_active = true
              AND mc.id = ANY($1::bigint[])
              AND ce.unit_id = ANY($2::text[])
              AND ${shownConceptSql("mc.")}
              AND ${basicConceptExclusionSql("mc.")}
              AND NOT EXISTS (
                SELECT 1
                  FROM kg.concept_unit_edges mce
                 WHERE mce.concept_id = mc.id
                   AND mce.is_active = true
                   AND mce.unit_id LIKE 'L3-MID%'
              )
         ),
         high_ch AS (
           SELECT DISTINCT 'high'::text AS track, ce.unit_id AS unit_id
             FROM kg.concept_unit_edges ce
             JOIN kg.math_concepts mc ON mc.id = ce.concept_id
            WHERE ce.is_active = true
              AND mc.id = ANY($1::bigint[])
              AND ce.unit_id LIKE 'L4-H%'
              AND ${shownConceptSql("mc.")}
         )
         SELECT track, unit_id FROM basic_mid
         UNION
         SELECT track, unit_id FROM basic_extra
         UNION
         SELECT track, unit_id FROM high_ch`,
        [conceptIds, basicSubjectIds]
      )
    ).rows;
    return rows.map((r) => ({ track: r.track, unitId: r.unit_id }));
  });
}

// 개념 간 문제 전이 시 전체 Redis 캐시를 날리지 않고 영향 받는 키만 현재 버전에 즉시 전파한다.
// - ontology:concept-problems:{fromConceptId}, {toConceptId}
// - 영향 받는 단원의 ontology:chapter-concepts:{track}:{unitId} (exampleCount 반영)
// - ontology:search:* (exampleCount가 포함된 검색 캐시만 선택 삭제)
// 오류 발생 시 안전하게 전체 무효화(invalidate)로 폴백한다.
export async function propagateProblemTransferToCache(
  input: ProblemTransferCacheInput,
  deps?: ProblemTransferCacheDeps
): Promise<ProblemTransferCacheResult> {
  const cache = deps?.cache ?? getKgCache();
  const loadConceptProblems = deps?.fetchConceptProblems ?? fetchConceptProblemsForCache;
  const loadAffectedChapters = deps?.fetchAffectedChapters ?? fetchAffectedChaptersForConcepts;
  const loadChapterConcepts = deps?.fetchChapterConcepts ?? getChapterConcepts;

  try {
    const version = await cache.getVersion();
    const conceptIds = [...new Set([input.fromConceptId, input.toConceptId])];

    const [conceptProblemPairs, rawChapters] = await Promise.all([
      Promise.all(
        conceptIds.map(async (conceptId) => ({
          conceptId,
          problems: await loadConceptProblems(conceptId),
        }))
      ),
      loadAffectedChapters(conceptIds),
    ]);

    const seenChapters = new Set<string>();
    const affectedChapters: AffectedChapterRef[] = [];
    for (const ch of rawChapters) {
      const key = `${ch.track}:${ch.unitId}`;
      if (seenChapters.has(key)) continue;
      seenChapters.add(key);
      affectedChapters.push(ch);
    }

    const chapterPayloads = await Promise.all(
      affectedChapters.map(async (ch) => ({
        ...ch,
        concepts: await loadChapterConcepts(ch.unitId, ch.track),
      }))
    );

    const entries: { logicalKey: string; value: unknown; ttlSec: number }[] = [
      ...conceptProblemPairs.map(({ conceptId, problems }) => ({
        logicalKey: kgCacheKeys.conceptProblems(conceptId),
        value: {
          conceptId,
          total: problems.length,
          syncedCount: 0,
          problems,
        },
        ttlSec: NO_TTL_SEC,
      })),
      ...chapterPayloads.map((ch) => ({
        logicalKey: kgCacheKeys.chapterConcepts(ch.track, ch.unitId),
        value: {
          unitId: ch.unitId,
          track: ch.track,
          total: ch.concepts.length,
          concepts: ch.concepts,
        },
        ttlSec: NO_TTL_SEC,
      })),
    ];

    const { written, backend } = await cache.setBatchAtVersion(version, entries);
    const clearedSearchKeys = await cache.deleteByLogicalPattern(
      version,
      "ontology:search:*"
    );

    return {
      mode: "targeted",
      backend,
      version,
      updatedKeys: written,
      clearedSearchKeys,
      affectedChapters,
    };
  } catch (err) {
    if (process.env.NODE_ENV !== "test") {
      console.warn(
        "[kgCache] Targeted transfer propagation failed, falling back to full invalidation:",
        err instanceof Error ? err.message : String(err)
      );
    }
    const nextVer = await cache.invalidate().catch(() => 0);
    return {
      mode: "invalidated",
      backend: cache.backend,
      version: nextVer,
      updatedKeys: 0,
      clearedSearchKeys: 0,
      affectedChapters: [],
    };
  }
}

export interface ConceptSyncCacheInput {
  conceptId: number;
  includeProblems?: boolean;
  /** 단원별 개념 수가 달라지는 등록·단원 이동에서 단원 트리도 함께 다시 저장한다. */
  includeTree?: boolean;
}

export interface ConceptSyncCacheResult {
  mode: "targeted" | "invalidated";
  backend: KgCacheBackend;
  version: number;
  updatedKeys: number;
  clearedSearchKeys: number;
  affectedChapters: AffectedChapterRef[];
  concept: OntologyConceptDTO | null;
}

export interface ConceptSyncCacheDeps {
  cache?: KgCacheInstance;
  fetchAffectedChapters?: (conceptIds: number[]) => Promise<AffectedChapterRef[]>;
  fetchChapterConcepts?: (
    unitId: string,
    track: "basic" | "high"
  ) => Promise<OntologyConceptDTO[]>;
  fetchConceptProblems?: (conceptId: number) => Promise<OntologyProblemDTO[]>;
  fetchTree?: () => Promise<OntologyTreeResponse>;
}

// 개별 개념 원본 동기화 후 전체 Redis 캐시를 날리지 않고, 해당 개념이 속한 단원의
// chapter-concepts 키(및 선택적으로 concept-problems·단원 트리)를 현재 버전에 즉시 전파한다.
// 검색 캐시(ontology:search:*)만 선택 삭제하고, 오류 시 전체 무효화(invalidate)로 폴백한다.
export async function propagateConceptSyncToCache(
  input: ConceptSyncCacheInput,
  deps?: ConceptSyncCacheDeps
): Promise<ConceptSyncCacheResult> {
  const cache = deps?.cache ?? getKgCache();
  const loadAffectedChapters = deps?.fetchAffectedChapters ?? fetchAffectedChaptersForConcepts;
  const loadChapterConcepts = deps?.fetchChapterConcepts ?? getChapterConcepts;
  const loadConceptProblems = deps?.fetchConceptProblems ?? fetchConceptProblemsForCache;

  try {
    const version = await cache.getVersion();
    const rawChapters = await loadAffectedChapters([input.conceptId]);

    const seenChapters = new Set<string>();
    const affectedChapters: AffectedChapterRef[] = [];
    for (const ch of rawChapters) {
      const key = `${ch.track}:${ch.unitId}`;
      if (seenChapters.has(key)) continue;
      seenChapters.add(key);
      affectedChapters.push(ch);
    }

    const [chapterPayloads, problems, tree] = await Promise.all([
      Promise.all(
        affectedChapters.map(async (ch) => ({
          ...ch,
          concepts: await loadChapterConcepts(ch.unitId, ch.track),
        }))
      ),
      input.includeProblems
        ? loadConceptProblems(input.conceptId)
        : Promise.resolve<OntologyProblemDTO[] | null>(null),
      input.includeTree ? (deps?.fetchTree ?? getMathOntologyTree)() : null,
    ]);

    let updatedConcept: OntologyConceptDTO | null = null;
    for (const ch of chapterPayloads) {
      const found = ch.concepts.find((c) => c.id === input.conceptId);
      if (found) {
        updatedConcept = found;
        break;
      }
    }

    const entries: { logicalKey: string; value: unknown; ttlSec: number }[] =
      chapterPayloads.map((ch) => ({
        logicalKey: kgCacheKeys.chapterConcepts(ch.track, ch.unitId),
        value: {
          unitId: ch.unitId,
          track: ch.track,
          total: ch.concepts.length,
          concepts: ch.concepts,
        },
        ttlSec: NO_TTL_SEC,
      }));

    if (tree) entries.push({ logicalKey: kgCacheKeys.tree(), value: tree, ttlSec: NO_TTL_SEC });

    if (problems !== null) {
      entries.push({
        logicalKey: kgCacheKeys.conceptProblems(input.conceptId),
        value: {
          conceptId: input.conceptId,
          total: problems.length,
          syncedCount: 0,
          problems,
        },
        ttlSec: NO_TTL_SEC,
      });
    }

    const { written, backend } =
      entries.length > 0
        ? await cache.setBatchAtVersion(version, entries)
        : { written: 0, backend: cache.backend };

    const clearedSearchKeys = await cache.deleteByLogicalPattern(
      version,
      "ontology:search:*"
    );

    return {
      mode: "targeted",
      backend,
      version,
      updatedKeys: written,
      clearedSearchKeys,
      affectedChapters,
      concept: updatedConcept,
    };
  } catch (err) {
    if (process.env.NODE_ENV !== "test") {
      console.warn(
        "[kgCache] Targeted concept sync propagation failed, falling back to full invalidation:",
        err instanceof Error ? err.message : String(err)
      );
    }
    const nextVer = await cache.invalidate().catch(() => 0);
    return {
      mode: "invalidated",
      backend: cache.backend,
      version: nextVer,
      updatedKeys: 0,
      clearedSearchKeys: 0,
      affectedChapters: [],
      concept: null,
    };
  }
}

export interface UnitRenameCacheResult {
  mode: "targeted" | "invalidated";
  backend: KgCacheBackend;
  version: number;
  updatedKeys: number;
  clearedSearchKeys: number;
}

export interface UnitRenameCacheDeps {
  cache?: KgCacheInstance;
  fetchTree?: () => Promise<OntologyTreeResponse>;
  fetchChapterQuestions?: (unitId: string) => Promise<ChapterQuestionsResponse | null>;
}

// 단원명 변경 후 ontology:tree 및 해당 단원의 ontology:chapter-questions:{unitId}를 현재 버전에 즉시 전파하고
// 검색 캐시(ontology:search:*)를 비운다. 실패 시 전체 무효화로 폴백한다.
export async function propagateUnitRenameToCache(
  input: { unitId: string },
  deps?: UnitRenameCacheDeps
): Promise<UnitRenameCacheResult> {
  const cache = deps?.cache ?? getKgCache();
  const loadTree = deps?.fetchTree ?? getMathOntologyTree;
  const loadQuestions =
    deps?.fetchChapterQuestions ?? ((uid: string) => getChapterQuestions(uid, 0));

  try {
    const version = await cache.getVersion();
    const [tree, chapterQuestions] = await Promise.all([
      loadTree(),
      loadQuestions(input.unitId),
    ]);

    const entries: { logicalKey: string; value: unknown; ttlSec: number }[] = [
      { logicalKey: kgCacheKeys.tree(), value: tree, ttlSec: NO_TTL_SEC },
    ];
    if (chapterQuestions) {
      entries.push({
        logicalKey: kgCacheKeys.chapterQuestions(input.unitId),
        value: chapterQuestions,
        ttlSec: NO_TTL_SEC,
      });
    }

    const { written, backend } = await cache.setBatchAtVersion(version, entries);
    const clearedSearchKeys = await cache.deleteByLogicalPattern(
      version,
      "ontology:search:*"
    );

    return {
      mode: "targeted",
      backend,
      version,
      updatedKeys: written,
      clearedSearchKeys,
    };
  } catch (err) {
    if (process.env.NODE_ENV !== "test") {
      console.warn(
        "[kgCache] Targeted unit rename propagation failed, falling back to full invalidation:",
        err instanceof Error ? err.message : String(err)
      );
    }
    const nextVer = await cache.invalidate().catch(() => 0);
    return {
      mode: "invalidated",
      backend: cache.backend,
      version: nextVer,
      updatedKeys: 0,
      clearedSearchKeys: 0,
    };
  }
}

export interface ConceptDeleteCacheInput {
  conceptId: number;
  affectedChapters: AffectedChapterRef[];
}

export interface ConceptDeleteCacheResult {
  mode: "targeted" | "invalidated";
  backend: KgCacheBackend;
  version: number;
  updatedKeys: number;
  clearedSearchKeys: number;
  affectedChapters: AffectedChapterRef[];
}

export interface ConceptDeleteCacheDeps {
  cache?: KgCacheInstance;
  fetchTree?: () => Promise<OntologyTreeResponse>;
  fetchChapterConcepts?: (
    unitId: string,
    track: "basic" | "high"
  ) => Promise<OntologyConceptDTO[]>;
}

// 중복 개념 제거 후 사전 수집한 단원의 chapter-concepts 와 ontology:tree 를 현재 버전에 즉시 전파하고
// 해당 개념의 concept-problems 및 검색 캐시를 정리한다.
export async function propagateConceptDeleteToCache(
  input: ConceptDeleteCacheInput,
  deps?: ConceptDeleteCacheDeps
): Promise<ConceptDeleteCacheResult> {
  const cache = deps?.cache ?? getKgCache();
  const loadTree = deps?.fetchTree ?? getMathOntologyTree;
  const loadChapterConcepts = deps?.fetchChapterConcepts ?? getChapterConcepts;

  try {
    const version = await cache.getVersion();
    const seen = new Set<string>();
    const affectedChapters: AffectedChapterRef[] = [];
    for (const ch of input.affectedChapters) {
      const key = `${ch.track}:${ch.unitId}`;
      if (seen.has(key)) continue;
      seen.add(key);
      affectedChapters.push(ch);
    }

    const [tree, chapterPayloads] = await Promise.all([
      loadTree(),
      Promise.all(
        affectedChapters.map(async (ch) => ({
          ...ch,
          concepts: await loadChapterConcepts(ch.unitId, ch.track),
        }))
      ),
    ]);

    const entries: { logicalKey: string; value: unknown; ttlSec: number }[] = [
      { logicalKey: kgCacheKeys.tree(), value: tree, ttlSec: NO_TTL_SEC },
      ...chapterPayloads.map((ch) => ({
        logicalKey: kgCacheKeys.chapterConcepts(ch.track, ch.unitId),
        value: {
          unitId: ch.unitId,
          track: ch.track,
          total: ch.concepts.length,
          concepts: ch.concepts,
        },
        ttlSec: NO_TTL_SEC,
      })),
    ];

    const { written, backend } = await cache.setBatchAtVersion(version, entries);
    const clearedSearchKeys = await cache.deleteByLogicalPattern(
      version,
      "ontology:search:*"
    );
    await cache
      .deleteByLogicalPattern(version, kgCacheKeys.conceptProblems(input.conceptId))
      .catch(() => 0);

    return {
      mode: "targeted",
      backend,
      version,
      updatedKeys: written,
      clearedSearchKeys,
      affectedChapters,
    };
  } catch (err) {
    if (process.env.NODE_ENV !== "test") {
      console.warn(
        "[kgCache] Targeted concept delete propagation failed, falling back to full invalidation:",
        err instanceof Error ? err.message : String(err)
      );
    }
    const nextVer = await cache.invalidate().catch(() => 0);
    return {
      mode: "invalidated",
      backend: cache.backend,
      version: nextVer,
      updatedKeys: 0,
      clearedSearchKeys: 0,
      affectedChapters: [],
    };
  }
}
