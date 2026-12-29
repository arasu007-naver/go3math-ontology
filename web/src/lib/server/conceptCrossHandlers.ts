import type { PoolClient } from "pg";
import { z } from "zod";
import { isCrossUnit } from "@/lib/conceptCross";
import { missingKeys } from "@/lib/conceptCrossTrial";
import { decideCrossReview, listCrossReviews, listCrossUnits, runCrossUnit, undoCrossReview } from "./conceptCross";
import { invalidateKgCache } from "./kgCache";
import { pool } from "./l2oPool";

// /api/concept-cross 라우트의 요청 검증·트랜잭션·응답. 세션 확인은 라우트가 한다.

const Run = z.object({ unitId: z.string().refine(isCrossUnit) });
const Pair = z.object({ src: z.int().positive(), dst: z.int().positive() });
const Decision = Pair.extend({ approve: z.boolean() });

// 실행 중인 단원. 모듈이 다시 로드되거나 라우트마다 따로 묶여도 서버 프로세스 안에서 하나만 쓰도록 globalThis 에 둔다
const shared = globalThis as typeof globalThis & { __go3ConceptCrossRunning?: Set<string> };
const running = (shared.__go3ConceptCrossRunning ??= new Set());

const fail = (status: number, error: string) => Response.json({ error }, { status });
const message = (e: unknown) => (e instanceof Error ? e.message : String(e));

// 저장하지 못한 까닭. 화면은 error 를 그 줄에 보인다.
const REFUSED = {
  not_found: [404, "승인 대기 목록에 없는 쌍입니다. 이미 정했거나 다시 실행해 없어졌습니다."],
  cycle: [409, "순환이 생겨 저장하지 않았습니다."],
  redundant: [409, "이미 다른 개념을 거쳐 이어져 있어 저장하지 않았습니다."],
} as const;

async function inTransaction<T>(fn: (c: PoolClient) => Promise<T>): Promise<T> {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const result = await fn(client);
    await client.query("COMMIT");
    return result;
  } catch (err) {
    await client.query("ROLLBACK").catch(() => {});
    throw err;
  } finally {
    client.release();
  }
}

// COMMIT 뒤에 부른다. 결정은 이미 저장됐으므로 캐시 오류는 기록만 한다.
async function refreshCache(refresh: () => Promise<unknown>): Promise<void> {
  try {
    await refresh();
  } catch (e) {
    console.warn(`[concept-cross] KG 캐시 무효화 실패: ${message(e)}`);
  }
}

export async function handleUnits(): Promise<Response> {
  try {
    return Response.json({ units: await listCrossUnits() });
  } catch (e) {
    return fail(500, message(e));
  }
}

// 한 단원에 몇 분이 걸려 브라우저나 프록시가 연결을 끊을 수 있다. 끝날 때까지 공백을 보내 잇고 마지막에 JSON 을 보낸다.
// JSON 앞의 공백은 해석에 영향이 없다. work 는 실패하지 않는 promise 여야 하고, 접속이 끊겨도 끝까지 돈다.
const HEARTBEAT_MS = 15_000;
function streamJson(work: Promise<unknown>): Response {
  const encoder = new TextEncoder();
  let timer: ReturnType<typeof setInterval> | undefined;
  let open = true;
  const close = () => {
    open = false;
    clearInterval(timer);
  };
  const stream = new ReadableStream({
    start(controller) {
      const beat = () => controller.enqueue(encoder.encode(" "));
      beat();
      timer = setInterval(beat, HEARTBEAT_MS);
      void work.then((body) => {
        if (!open) return; // 접속이 끊겼다
        close();
        controller.enqueue(encoder.encode(JSON.stringify(body)));
        controller.close();
      });
    },
    cancel: close,
  });
  return new Response(stream, {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store, no-transform", // no-transform 이면 Next 와 프록시가 압축하느라 모아 두지 않는다
      "X-Accel-Buffering": "no", // nginx 가 응답을 모아 두지 않게
    },
  });
}

// 끝나야 단원을 푼다. 던지지 않는다.
async function runGuarded(unitId: string, run: typeof runCrossUnit): Promise<unknown> {
  try {
    const result = await run(unitId);
    console.info(`[concept-cross] ${unitId} ${JSON.stringify(result)}`);
    return result;
  } catch (e) {
    console.warn(`[concept-cross] ${unitId} 실패: ${message(e)}`);
    return { error: message(e).slice(0, 300) };
  } finally {
    running.delete(unitId);
  }
}

const RUN_DEPS = { units: listCrossUnits, missing: () => missingKeys(process.env), run: runCrossUnit };

// 모델을 부르기 전에 아는 오류는 HTTP 상태로, 그 뒤의 오류는 200 의 본문 { error } 로 답한다.
export async function handleRun(body: unknown, deps = RUN_DEPS): Promise<Response> {
  const parsed = Run.safeParse(body);
  if (!parsed.success) return fail(400, "대상 단원의 unitId 가 필요합니다.");
  const { unitId } = parsed.data;
  try {
    if (!(await deps.units()).some((u) => u.unitId === unitId)) return fail(400, `실행할 수 없는 단원입니다: ${unitId}`);
  } catch (e) {
    return fail(500, message(e));
  }
  // 키 하나만 없어도 다른 모델의 요금은 나가므로 먼저 확인한다
  const missing = deps.missing();
  if (missing.length) return Response.json({ error: `환경 변수가 없습니다: ${missing.join(", ")}`, reason: "missing_key" }, { status: 503 });
  if (running.has(unitId)) return fail(409, "이미 실행 중인 단원입니다.");
  running.add(unitId);
  return streamJson(runGuarded(unitId, deps.run));
}

export async function handleReviews(): Promise<Response> {
  try {
    return Response.json(await listCrossReviews(pool));
  } catch (e) {
    return fail(500, message(e));
  }
}

export async function handleDecide(body: unknown, actor: string, refresh: () => Promise<unknown> = invalidateKgCache): Promise<Response> {
  const parsed = Decision.safeParse(body);
  if (!parsed.success) return fail(400, "src·dst(양의 정수)와 approve(불리언)가 필요합니다.");
  try {
    const status = await inTransaction((c) => decideCrossReview(c, { ...parsed.data, actor }));
    if (status === "approved") await refreshCache(refresh);
    if (status === "approved" || status === "rejected") return Response.json({ status });
    const [code, error] = REFUSED[status];
    return Response.json({ status, error }, { status: code });
  } catch (e) {
    return fail(500, message(e));
  }
}

export async function handleUndo(body: unknown, refresh: () => Promise<unknown> = invalidateKgCache): Promise<Response> {
  const parsed = Pair.safeParse(body);
  if (!parsed.success) return fail(400, "src·dst(양의 정수)가 필요합니다.");
  try {
    const { status, relationRemoved } = await inTransaction((c) => undoCrossReview(c, parsed.data));
    if (status === "not_found") return Response.json({ status, error: "되돌릴 결정이 없습니다." }, { status: 404 });
    if (relationRemoved) await refreshCache(refresh);
    return Response.json({ status });
  } catch (e) {
    return fail(500, message(e));
  }
}
