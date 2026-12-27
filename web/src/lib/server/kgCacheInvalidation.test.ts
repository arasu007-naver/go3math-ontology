import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";
import pg from "pg";
import { getKgCache, kgCacheKeys, kgCached } from "./kgCache.ts";
import { warmKgCache } from "./kgCacheWarm.ts";
import { writeGroupToKg } from "./l2oKg.ts";
import { syncProblemsFromLegacy, type LegacyQuestionUnitRow } from "./problemLegacySync.ts";
import { syncConceptFromLegacy } from "../c2w/server/legacySync.ts";
import { addTocUnitLinks, deleteTocUnitLink } from "../graphDb.ts";

// KG 를 바꾸는 함수가 커밋 뒤 캐시를 무효화하는지 확인한다. DB 는 pg.Pool 을 가로채 흉내 내고(실제 연결 없음), 캐시는 인메모리로 쓴다.
delete process.env.REDIS_HOST;
delete process.env.REDIS_URL;

type Rows = Record<string, unknown>[];
let answer: (sql: string) => Rows | Promise<Rows> = () => [];
const query = async (sql: string) => {
  const rows = await answer(sql);
  return { rows, rowCount: rows.length };
};
Object.assign(pg.Pool.prototype, { query, connect: async () => ({ query, release() {} }) });
const fakePool = new pg.Pool();

let loads = 0;
const readTree = () => kgCached(kgCacheKeys.tree(), async () => ({ load: ++loads }));

beforeEach(async () => {
  answer = () => [];
  await getKgCache().invalidate();
  await readTree();
  assert.equal((await readTree()).status, "hit");
});

const legacyConcept = {
  id: 7, rawTitle: "새 제목", rawStatement: "본문", htmlTitle: null, htmlStatement: null, conceptType: null, mathField: null,
  curriculumType: null, schoolType: null, curriculumYear: null, difficultyLevel: null, imgPath: null, writtenBy: null, writtenAt: null, updatedAt: null,
};
const groupWrite = { groupId: 1, unitId: "L4-HCM1-01", judgedBy: "override:tester", confidence: null, rationale: null, jobId: null };
const groupDb = (sql: string): Rows => {
  if (sql.includes("FROM l2o.dedupe_group g")) return [{ rep: 7, kg_concept_id: null, members: [7] }];
  if (sql.includes("RETURNING id")) return [{ id: 100 }];
  return [];
};
const readLegacyConcepts = (async () => [legacyConcept]) as unknown as Parameters<typeof writeGroupToKg>[1];

test("writeGroupToKg: 커밋하면 캐시를 무효화한다", async () => {
  answer = groupDb;
  await writeGroupToKg(groupWrite, readLegacyConcepts);
  assert.equal((await readTree()).status, "miss");
});

test("writeGroupToKg: 롤백되면 캐시를 그대로 둔다", async () => {
  answer = (sql) => {
    if (sql.includes("INSERT INTO kg.concept_unit_edges")) throw new Error("boom");
    return groupDb(sql);
  };
  await assert.rejects(writeGroupToKg(groupWrite, readLegacyConcepts), /boom/);
  assert.equal((await readTree()).status, "hit");
});

test("addTocUnitLinks · deleteTocUnitLink: 등록과 해제가 캐시를 무효화한다", async () => {
  answer = (sql) => {
    if (sql.includes("AS root")) return [{ id: "L4-HCM1-01", level: 4, root: "L4-HCM1-01" }];
    if (sql.includes("INSERT INTO kg.toc_unit_links")) return [{ id: "5", node_id: null }];
    if (sql.includes("AS o FROM")) return [{ o: 1 }];
    return [];
  };
  await addTocUnitLinks({
    stem: "book", title: "Book", documentId: null, toc: { key: "k", level: "1", label: "절", page: 1 },
    parentIds: ["L4-HCM1-01"], pageKind: null, page: null, user: "tester",
  });
  assert.equal((await readTree()).status, "miss");
  assert.equal((await readTree()).status, "hit");

  await deleteTocUnitLink(5);
  assert.equal((await readTree()).status, "miss");
});

const kgConcept = {
  source_id: 7, title: "옛 제목", statement: "본문", html_title: null, html_statement: null, concept_type: null, math_field: null,
  difficulty_level: null, img_path: null, written_by: null,
};
const readConcept = (async () => [legacyConcept]) as unknown as Parameters<typeof syncConceptFromLegacy>[2];

test("syncConceptFromLegacy: 원본이 바뀐 때만 캐시를 무효화한다", async () => {
  answer = (sql) => (sql.startsWith("SELECT") ? [{ ...kgConcept, title: "새 제목" }] : []);
  assert.equal((await syncConceptFromLegacy(fakePool, 3, readConcept)).updated, false);
  assert.equal((await readTree()).status, "hit");

  answer = (sql) => (sql.startsWith("SELECT") ? [kgConcept] : []);
  assert.equal((await syncConceptFromLegacy(fakePool, 3, readConcept)).updated, true);
  assert.equal((await readTree()).status, "miss");
});

const kgProblem = (id: number) => ({ id, legacy_question_unit_id: String(id), problem_html: "옛 문제", solution_html: "", answer_html: "" });
const legacyUnit = (id: number): LegacyQuestionUnitRow => ({
  id, rawStatement: "새 문제", rawNoteStatement: "", answer: "", answerHtml: null, imgPath: null, updatedAt: null,
});

test("syncProblemsFromLegacy: 일부만 반영되고 실패해도 캐시를 무효화한다", async () => {
  let updates = 0;
  answer = (sql) => {
    if (sql.includes("UPDATE kg.problems") && ++updates === 2) throw new Error("boom");
    return sql.trimStart().startsWith("SELECT") ? [kgProblem(1), kgProblem(2)] : [];
  };
  const r = await syncProblemsFromLegacy(fakePool, [1, 2], async (ids) => ids.map(legacyUnit));
  assert.match(r.error ?? "", /boom/);
  assert.equal((await readTree()).status, "miss");
});

test("읽는 도중 캐시가 무효화되면 그 결과를 옛 버전 키에 남기지 않는다", async () => {
  const cache = getKgCache();
  const version = await cache.getVersion();
  await kgCached("ontology:concept-problems:1", async () => {
    await cache.invalidate();
    return { total: 1 };
  });
  assert.equal(await cache.deleteByLogicalPattern(version, "*"), 0);
  assert.equal((await kgCached("ontology:concept-problems:1", async () => ({ total: 2 }))).data.total, 2);
});

test("warmKgCache: 적재 중에 그래프가 바뀌면 바뀌기 전 내용을 새 버전에 쓰지 않는다", async () => {
  let written = false;
  answer = async (sql) => {
    if (!sql.includes("AS basic_chapters")) return [];
    if (!written) {
      written = true;
      await getKgCache().invalidate(); // 트리를 읽는 사이 다른 요청이 그래프를 고쳤다
    }
    return [{}];
  };
  await warmKgCache();
  assert.equal(written, true);
  assert.equal((await readTree()).status, "miss");
});
