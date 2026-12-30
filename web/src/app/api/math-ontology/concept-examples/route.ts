import { z } from "zod";
import { requireSession } from "@/lib/server/auth";
import { writeWorkLog } from "@/lib/server/workLog";
import { ConceptExampleError, registerConceptExamples } from "@/lib/server/conceptExampleRegister";
import { propagateProblemTransferToCache } from "@/lib/server/kgCacheWarm";

const ImportedExampleSchema = z.object({
  clientId: z.number().int().optional(),
  sectionLabel: z.string().max(255).optional(),
  sourceBook: z.string().max(255).optional(),
  problemHtml: z.string().trim().min(1, "가져온 예제의 문제 내용이 필요합니다."),
  solutionHtml: z.string().optional().default(""),
  answerHtml: z.string().optional().default(""),
  hintHtml: z.string().nullable().optional().default(null),
  problemMd: z.string().optional(),
  solutionMd: z.string().optional(),
  answerMd: z.string().optional(),
  hintMd: z.string().nullable().optional(),
});

const Body = z
  .object({
    conceptId: z.number().int().positive(),
    problemIds: z.array(z.number().int().positive()).max(200).optional().default([]),
    importedExamples: z.array(ImportedExampleSchema).max(200).optional().default([]),
    candidateTransfer: z.boolean().optional(),
  })
  .refine(
    (d) => {
      const total = d.problemIds.length + d.importedExamples.length;
      return total >= 1 && total <= 200;
    },
    {
      message: "등록할 문제(problemIds 또는 importedExamples)는 1개 이상 200개 이하이어야 합니다.",
    }
  );

// POST /api/math-ontology/concept-examples
// 골라낸 문제를 개념의 예제로 등록한다.
// - 기존 DB 문제: kg.problem_concept_edges 에 새 엣지 추가
// - 가져온 JSON 예제: MariaDB question_units 선반영 → PG kg.problems 업서트 → 엣지 추가 → Redis 캐시 전파
export async function POST(request: Request) {
  const s = await requireSession();
  if (s instanceof Response) return s;

  const parsed = Body.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return Response.json(
      { error: parsed.error.issues[0]?.message ?? "잘못된 요청입니다.", issues: parsed.error.issues },
      { status: 400 }
    );
  }

  const { conceptId, problemIds, importedExamples, candidateTransfer } = parsed.data;
  const actor = s.user.email || s.user.name || s.user.id;

  try {
    const result = await registerConceptExamples(
      { conceptId, problemIds, importedExamples, candidateTransfer, actor },
      { writeLog: writeWorkLog }
    );
    let cache:
      | {
          mode: "targeted" | "invalidated";
          backend: "redis" | "memory";
          version: number;
          updatedKeys: number;
          clearedSearchKeys: number;
        }
      | { mode: "skipped" };
    try {
      const cacheRes = await propagateProblemTransferToCache({
        fromConceptId: conceptId,
        toConceptId: conceptId,
      });
      cache = {
        mode: cacheRes.mode,
        backend: cacheRes.backend,
        version: cacheRes.version,
        updatedKeys: cacheRes.updatedKeys,
        clearedSearchKeys: cacheRes.clearedSearchKeys,
      };
    } catch (e) {
      console.error("[concept-examples] 캐시 갱신 실패", e);
      cache = { mode: "skipped" };
    }
    return Response.json({ ...result, cache });
  } catch (e) {
    if (e instanceof ConceptExampleError) {
      return Response.json({ error: e.message }, { status: e.status });
    }
    return Response.json(
      { error: `예제 등록 실패: ${e instanceof Error ? e.message : String(e)}` },
      { status: 500 }
    );
  }
}
