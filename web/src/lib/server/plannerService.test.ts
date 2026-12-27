// 실제 Postgres 로 계획 만들기·표시·이동·재배정을 확인한다.
// 사용: PLANNER_TEST_PG_URL=postgres://postgres@127.0.0.1:5432/planner_test npm run test:planner   (없으면 건너뜀)
// kg·planner 스키마를 지우고 다시 만들므로 로컬의 *_test DB 만 받는다.
import assert from "node:assert/strict";
import fs from "node:fs";
import { after, before, describe, test } from "node:test";
import pg from "pg";
import { DEFAULT_WEEKDAY_LIMITS, defaultPlanOptions, presetOptions } from "../planner/plan.ts";
import { getCalendarFeed, issueCalendarFeed, removeCalendarFeed, renderCalendarFeed, setCalendarStartTime } from "./plannerCalendar.ts";
import {
  PlannerError, createPlan, deletePlan, getItemContent, getPlannerState, moveItem, previewPlan, reflowPlan, setItemResult,
} from "./plannerService.ts";

const url = process.env.PLANNER_TEST_PG_URL;
if (url) {
  const u = new URL(url);
  if (!["127.0.0.1", "localhost"].includes(u.hostname) || !u.pathname.endsWith("_test"))
    throw new Error("PLANNER_TEST_PG_URL 은 로컬의 *_test DB 여야 합니다.");
}
const sql = (rel: string) => fs.readFileSync(new URL(`../../../${rel}`, import.meta.url), "utf8");
const ALG = "L4-HALG-03";
const CM = "L4-HCM1-01";
const MON = "2027-01-04";

describe("plannerService (Postgres)", { skip: url ? false : "PLANNER_TEST_PG_URL 없음" }, () => {
  let pool: pg.Pool;
  const input = (unitId: string, startDate = MON) => ({
    unitId, startDate, options: defaultPlanOptions(unitId), weekdayLimits: [...DEFAULT_WEEKDAY_LIMITS],
  });
  const status = (code: number) => (e: unknown) => e instanceof PlannerError && e.status === code;
  const items = async (user: string, today = MON) => (await getPlannerState(pool, user, today)).plans.flatMap((p) => p.items);
  const maxDay = (list: { date: string; units: number }[]) => {
    const m = new Map<string, number>();
    for (const i of list) m.set(i.date, (m.get(i.date) ?? 0) + i.units);
    return Math.max(...m.values());
  };

  before(async () => {
    pool = new pg.Pool({ connectionString: url });
    await pool.query("DROP SCHEMA IF EXISTS planner CASCADE; DROP SCHEMA IF EXISTS kg CASCADE");
    await pool.query(sql("db/schema.sql"));
    await pool.query(sql("../scripts/migrate-math-concepts/ddl/001-concept-tables.sql"));
    await pool.query(sql("db/problems-schema.sql"));
    await pool.query(sql("db/planner-schema.sql"));
    await pool.query(sql("db/planner-schema.sql")); // 멱등
    await pool.query("ALTER TABLE kg.nodes DROP CONSTRAINT nodes_level_check; ALTER TABLE kg.nodes DISABLE TRIGGER USER; ALTER TABLE kg.edges DISABLE TRIGGER USER");
    for (const [subject, sname, unit, uname] of [["L3-HIGH-ALG", "대수", ALG, "지수함수와 로그함수"], ["L3-HIGH-CM1", "공통수학1", CM, "다항식의 연산"]]) {
      await pool.query(
        `INSERT INTO kg.nodes (id, type, book, props) VALUES
           ($1, 'level', 'curriculum', jsonb_build_object('name', $2::text, 'level', 3)),
           ($3, 'level', 'curriculum', jsonb_build_object('name', $4::text, 'level', 4))`,
        [subject, sname, unit, uname]
      );
      await pool.query("INSERT INTO kg.edges (src, dst, type) VALUES ($1, $2, 'HAS_CHILD')", [subject, unit]);
    }
    let n = 0;
    const problem = async (section: string, unit: string, o: { concept?: number; meta?: object; md?: string } = {}) => {
      const id = (await pool.query(
        `INSERT INTO kg.problems (external_id, school_level, source_book, section_type, problem_md, answer_md, meta)
         VALUES ($1, 'high', '시험교재', $2, $3, '1', $4) RETURNING id`,
        [`T-${++n}`, section, o.md ?? `문제 ${n}`, JSON.stringify(o.meta ?? {})]
      )).rows[0].id;
      if (o.concept)
        await pool.query("INSERT INTO kg.problem_concept_edges (problem_id, concept_id, judged_by, display_order) VALUES ($1, $2, 't', $3)", [id, o.concept, n]);
      else
        for (const kind of ["chapter_problem", "unit_test"]) // 같은 단원에 두 종류로 연결돼도 한 번만 세야 한다
          await pool.query("INSERT INTO kg.problem_unit_edges (problem_id, unit_id, relation_kind, judged_by, display_order) VALUES ($1, $2, $3, 't', $4)", [id, unit, kind, n]);
    };
    let source = 1;
    for (const [unit, count] of [[ALG, 11], [CM, 3]] as const) {
      for (let i = 0; i < count; i++) {
        const id = Number((await pool.query("INSERT INTO kg.math_concepts (source_id, title, statement) VALUES ($1, $2, '본문') RETURNING id", [source, `개념 ${source++}`])).rows[0].id);
        await pool.query("INSERT INTO kg.concept_unit_edges (concept_id, unit_id, is_primary, judged_by) VALUES ($1, $2, true, 't')", [id, unit]);
        await problem("concept_example", unit, { concept: id, md: "다음을 증명하여라" });
        for (let k = 0; k < 3; k++) await problem("concept_example", unit, { concept: id });
      }
      for (let i = 0; i < 30; i++) await problem("chapter_problem", unit);
      for (let i = 0; i < 24; i++) await problem("exam", unit, { meta: { points: 3 + (i % 2), year: 2010 + i, month: 11 } });
    }
  });
  after(() => pool.end());

  test("미리보기와 저장이 설계 예시(117유닛, 4일)와 같다", async () => {
    const p = await previewPlan(pool, "u1", input(ALG));
    assert.equal(p.unitName, "지수함수와 로그함수");
    assert.equal(p.subjectName, "대수");
    assert.equal(p.totalUnits, 117);
    assert.deepEqual(p.counts, { concept: 11, example: 22, chapter: 10, exam: 16 });
    assert.deepEqual(p.days.map((d) => d.units), [30, 29, 28, 30]);
    assert.equal(p.endDate, "2027-01-07");
    assert.deepEqual(p.shortages, []);
    assert.equal((await items("u1")).length, 0, "미리보기는 저장하지 않는다");
    await createPlan(pool, "u1", input(ALG));
    assert.equal((await items("u1")).length, 59);
    assert.equal((await items("u2")).length, 0, "다른 사람에게 보이지 않는다");
  });

  test("공통수학은 기출이 있어도, 요청해도 넣지 않는다", async () => {
    const i = input(CM);
    i.options = { ...i.options, exam3: 5, exam4: 5 };
    const p = await previewPlan(pool, "cm", i);
    assert.deepEqual(p.counts, { concept: 3, example: 6, chapter: 20, exam: 0 });
    assert.deepEqual(p.shortages, []);
  });

  test("그때그때 고르기: 개념 일부, 문제만, 개념만", async () => {
    const ids = (await pool.query("SELECT concept_id::int AS id FROM kg.concept_unit_edges WHERE unit_id = $1 ORDER BY 1 LIMIT 2", [ALG])).rows.map((r) => r.id);
    const linked = (await pool.query("SELECT problem_id AS id FROM kg.problem_unit_edges pue JOIN kg.problems p ON p.id = pue.problem_id WHERE unit_id = $1 AND section_type = 'exam' AND meta->>'points' = '4' LIMIT 1", [ALG])).rows[0].id;
    await pool.query("INSERT INTO kg.problem_concept_edges (problem_id, concept_id, judged_by) VALUES ($1, $2, 't')", [linked, ids[0]]);
    const with_ = (o: object) => ({ ...input(ALG), options: { ...defaultPlanOptions(ALG), ...o } });
    const some = await previewPlan(pool, "u6", with_({ conceptIds: ids }));
    assert.deepEqual(some.counts, { concept: 2, example: 4, chapter: 0, exam: 1 }, "고른 개념에 연결된 기출만 들어간다");
    const problems = await previewPlan(pool, "u6", with_({ conceptIds: ids, ...presetOptions(ALG, "problems") }));
    assert.deepEqual(problems.counts, { concept: 0, example: 4, chapter: 0, exam: 1 });
    const concepts = await previewPlan(pool, "u6", with_(presetOptions(ALG, "concepts")));
    assert.deepEqual([concepts.counts.concept, concepts.totalUnits], [11, 11]);
    const other = (await pool.query("SELECT concept_id::int AS id FROM kg.concept_unit_edges WHERE unit_id = $1 LIMIT 1", [CM])).rows[0].id;
    await assert.rejects(previewPlan(pool, "u6", with_({ conceptIds: [other] })), status(400));
    await createPlan(pool, "u6", with_({ conceptIds: ids }));
    assert.deepEqual((await getPlannerState(pool, "u6", MON)).plans[0].options.conceptIds, ids);
  });

  test("두 단원이 겹쳐도 하루 36유닛을 넘지 않는다. 동시에 만들어도 같다", async () => {
    await Promise.all([createPlan(pool, "u3", input(ALG)), createPlan(pool, "u3", input(CM))]);
    assert.ok(maxDay(await items("u3")) <= 30);
  });

  test("오답은 다음 날 이후에 복습을 한 번 넣고, 취소하면 뺀다", async () => {
    await createPlan(pool, "u4", input(ALG));
    const target = (await items("u4")).find((i) => i.kind === "example")!;
    await setItemResult(pool, "u4", target.id, "wrong", MON);
    await setItemResult(pool, "u4", target.id, "wrong", MON);
    const review = (await items("u4")).filter((i) => i.isReview);
    assert.deepEqual(review.map((i) => [i.date, i.units, i.label]), [["2027-01-05", 2, target.label]]);
    await setItemResult(pool, "u4", target.id, "done", MON);
    assert.equal((await items("u4")).filter((i) => i.isReview).length, 0);
    const concept = (await items("u4")).find((i) => i.kind === "concept")!;
    await assert.rejects(setItemResult(pool, "u4", concept.id, "wrong", MON), status(400));
  });

  test("옮기기: 한도, 지난 날짜, 끝낸 항목, 남의 항목을 막는다", async () => {
    const list = await items("u1");
    const [a, b] = list.filter((i) => i.date === MON);
    await moveItem(pool, "u1", a.id, "2027-01-08", MON);
    assert.equal((await items("u1")).find((i) => i.id === a.id)!.date, "2027-01-08");
    const lasts = list.filter((i) => i.date === "2027-01-07");
    await moveItem(pool, "u1", lasts[0].id, MON, MON); // 29 + 3
    await moveItem(pool, "u1", lasts[1].id, MON, MON); // 32 + 3
    await assert.rejects(moveItem(pool, "u1", lasts[2].id, MON, MON), status(409));
    await assert.rejects(moveItem(pool, "u1", b.id, "2027-01-03", MON), status(400));
    await setItemResult(pool, "u1", b.id, "done", MON);
    await assert.rejects(moveItem(pool, "u1", b.id, "2027-01-09", MON), status(409));
    await assert.rejects(moveItem(pool, "u2", a.id, "2027-01-09", MON), status(404));
    await assert.rejects(setItemResult(pool, "u2", a.id, "done", MON), status(404));
    await assert.rejects(getItemContent(pool, "u2", a.id), status(404));
  });

  test("밀린 항목을 다시 배정해도 한도를 지키고 끝낸 항목은 그대로 둔다", async () => {
    await createPlan(pool, "u5", input(ALG));
    const first = await items("u5");
    await setItemResult(pool, "u5", first[0].id, "done", MON);
    const planId = (await getPlannerState(pool, "u5", MON)).plans[0].id;
    const today = "2027-01-06";
    assert.ok((await reflowPlan(pool, "u5", planId, today)) > 0);
    const after = await items("u5", today);
    assert.ok(after.filter((i) => !i.result).every((i) => i.date >= today));
    assert.equal(after.find((i) => i.id === first[0].id)!.date, MON);
    assert.ok(maxDay(after) <= 30);
    assert.equal(await reflowPlan(pool, "u5", planId, today), 0);
    await assert.rejects(reflowPlan(pool, "u1", planId, today), status(404));
  });

  test("캘린더 주소: 본인 일정만, 바꾸면 이전 주소는 끊긴다", async () => {
    const tokenOf = (f: Awaited<ReturnType<typeof getCalendarFeed>>) => f!.path.split("/").at(-2)!;
    assert.equal(await getCalendarFeed(pool, "u1"), null);
    await assert.rejects(setCalendarStartTime(pool, "u1", "19:00"), status(404));
    const first = tokenOf(await issueCalendarFeed(pool, "u1"));
    const other = tokenOf(await issueCalendarFeed(pool, "nobody"));
    const ics = (await renderCalendarFeed(pool, first))!;
    const days = new Set((await items("u1")).map((i) => i.date));
    assert.equal(ics.match(/BEGIN:VEVENT/g)!.length, days.size);
    assert.ok(!(await renderCalendarFeed(pool, other))!.includes("VEVENT"), "다른 사람 일정이 섞이지 않는다");
    await setCalendarStartTime(pool, "u1", "19:00");
    assert.match((await renderCalendarFeed(pool, first))!, /DTSTART:20270104T100000Z/);
    const second = await issueCalendarFeed(pool, "u1");
    assert.equal(second!.startTime, "19:00", "주소를 바꿔도 시각은 남는다");
    assert.equal(await renderCalendarFeed(pool, first), null);
    assert.equal(await renderCalendarFeed(pool, "x' OR 1=1"), null);
    await removeCalendarFeed(pool, "u1");
    assert.equal(await renderCalendarFeed(pool, tokenOf(second)), null);
  });

  test("본문 읽기, 삭제, 지원하지 않는 단원", async () => {
    const list = await items("u5");
    const c = await getItemContent(pool, "u5", list.find((i) => i.kind === "concept")!.id);
    assert.ok(c.concept && !c.problem);
    const p = await getItemContent(pool, "u5", list.find((i) => i.kind === "exam")!.id);
    assert.ok(p.problem?.problemHtml && !p.concept);
    const planId = (await getPlannerState(pool, "u5")).plans[0].id;
    await assert.rejects(deletePlan(pool, "u1", planId), status(404));
    await deletePlan(pool, "u5", planId);
    assert.equal((await items("u5")).length, 0);
    await assert.rejects(previewPlan(pool, "u5", input("L4-HGEO-01")), status(400));
    await assert.rejects(previewPlan(pool, "u5", input("L4-HPS-99")), status(404));
  });
});
