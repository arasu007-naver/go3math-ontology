import { z } from "zod";
import { requireSession } from "@/lib/server/auth";
import { pool } from "@/lib/server/l2oPool";
import { writeWorkLog } from "@/lib/server/workLog";
import { requestFix } from "@/lib/p2c/fixRequest";

const API_V3_URL = (process.env.API_V3_URL || "https://apiv3.qoolla.com").replace(/\/$/, "");
const OFFICE_MANAGER_URL = (process.env.OFFICE_MANAGER_URL || "https://coo.qoolla.com").replace(/\/$/, "");

const Body = z.object({
  problemId: z.number().int().positive(),
  conceptId: z.number().int().positive().optional(),
  reason: z.string().trim().max(1000).optional(),
});

let tableReady: Promise<void> | null = null;
function ensureTable() {
  tableReady ??= pool
    .query(`
      CREATE TABLE IF NOT EXISTS kg.problem_fix_requests (
        id               BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
        problem_id       BIGINT      NOT NULL REFERENCES kg.problems (id) ON DELETE CASCADE,
        concept_id       BIGINT      REFERENCES kg.math_concepts (id) ON DELETE SET NULL,
        external_id      TEXT        NOT NULL,
        reason           TEXT        NOT NULL DEFAULT '',
        status           TEXT        NOT NULL DEFAULT 'open'
                         CHECK (status IN ('open', 'resolved', 'dismissed')),
        apiv3_request_id BIGINT,
        requested_by     TEXT        NOT NULL,
        created_at       TIMESTAMPTZ NOT NULL DEFAULT now()
      );
      CREATE INDEX IF NOT EXISTS problem_fix_requests_problem_idx
        ON kg.problem_fix_requests (problem_id, created_at DESC);
      CREATE INDEX IF NOT EXISTS problem_fix_requests_concept_idx
        ON kg.problem_fix_requests (concept_id)
        WHERE concept_id IS NOT NULL;
      CREATE INDEX IF NOT EXISTS problem_fix_requests_open_idx
        ON kg.problem_fix_requests (created_at DESC)
        WHERE status = 'open';
    `)
    .then(() => undefined)
    .catch((e) => {
      tableReady = null;
      throw e;
    });
  return tableReady;
}

// POST /api/graph/problem-fix-request { problemId, conceptId?, reason? }
// 1. kg.problems.legacy_question_unit_id(MariaDB question_units.id)로 apiv3 POST /api/unit-fix-requests(sourceType='UNIT')를 호출해
//    https://coo.qoolla.com (office-manager) 수정 요청함으로 전달한다.
// 2. 수정 요청 이력을 kg.problem_fix_requests 와 kg.work_log 에 함께 기록한다.
export async function POST(request: Request) {
  const s = await requireSession();
  if (s instanceof Response) return s;

  const parsed = Body.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return Response.json({ error: "problemId 는 양의 정수여야 합니다." }, { status: 400 });
  }

  const { problemId, conceptId, reason = "" } = parsed.data;
  try {
    await ensureTable();

    const probRes = await pool.query<{
      id: number;
      external_id: string;
      legacy_question_unit_id: string | null;
      source_book: string;
      section_type: string;
    }>(
      `SELECT id::int, external_id, legacy_question_unit_id::text, source_book, section_type
         FROM kg.problems
        WHERE id = $1 AND is_active = true`,
      [problemId]
    );
    const prob = probRes.rows[0];
    if (!prob) {
      return Response.json({ error: "해당 문제를 찾을 수 없습니다." }, { status: 404 });
    }

    const legacyId = prob.legacy_question_unit_id ? Number.parseInt(prob.legacy_question_unit_id, 10) : null;
    if (!legacyId || !Number.isInteger(legacyId) || legacyId <= 0) {
      return Response.json(
        { error: "MariaDB 원본(question_units)이 연결되지 않아 coo.qoolla.com 수정 요청을 보낼 수 없습니다." },
        { status: 409 }
      );
    }

    // office-manager(https://coo.qoolla.com) FixRequestsDock 으로 수정 요청 전달 (apiv3 unit-fix-requests)
    const upstream = await requestFix(legacyId, s.token, API_V3_URL, fetch, "UNIT");
    if (upstream.status !== 200) {
      return Response.json(upstream.body, { status: upstream.status });
    }
    const apiv3RequestId = typeof upstream.body.id === "number" ? upstream.body.id : null;

    const actor = s.user.name || s.user.email || s.user.id;
    const inserted = await pool.query<{ id: number }>(
      `INSERT INTO kg.problem_fix_requests (
         problem_id, concept_id, external_id, reason, apiv3_request_id, requested_by
       )
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id::int`,
      [problemId, conceptId ?? null, prob.external_id, reason, apiv3RequestId, actor]
    );

    const requestId = inserted.rows[0].id;
    await writeWorkLog({
      category: "problem",
      action: "update",
      summary: reason
        ? `coo.qoolla.com 문제 수정 요청 (${prob.external_id}, 원본 #${legacyId}): ${reason.slice(0, 80)}`
        : `coo.qoolla.com 문제 수정 요청 (${prob.external_id}, 원본 #${legacyId})`,
      itemCount: 1,
      bookStem: prob.source_book,
      actor,
      detail: {
        requestId,
        problemId,
        conceptId: conceptId ?? null,
        externalId: prob.external_id,
        legacyQuestionUnitId: legacyId,
        sectionType: prob.section_type,
        reason,
        apiv3RequestId,
      },
    });

    return Response.json({
      ok: true,
      id: requestId,
      externalId: prob.external_id,
      legacyQuestionUnitId: legacyId,
      apiv3RequestId,
      cooUrl: `${OFFICE_MANAGER_URL}/unit-form?id=${legacyId}`,
    });
  } catch (e) {
    return Response.json(
      { error: e instanceof Error ? e.message : "수정 요청 전송 중 오류가 발생했습니다." },
      { status: 500 }
    );
  }
}
