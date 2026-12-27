// 실행: npm run test:concept-cross
import { test } from "node:test";
import assert from "node:assert/strict";
import { defaultCrossDeps, judgeCross, type CrossConcept, type CrossDeps } from "./conceptCross.ts";
import type { Usage } from "./conceptOrder.ts";

const concept = (id: number, unitId: string): CrossConcept => ({ id, unitId, title: `개념${id}`, statement: `본문${id}` });
const PRIORS = [concept(11, "L4-HCM1-01"), concept(12, "L4-HCM1-01"), concept(13, "L4-HCM1-02")];
const TARGETS = [concept(21, "L4-HCM2-01")];
const PATHS = new Map([
  ["L4-HCM1-01", "공통수학1 > 다항식"],
  ["L4-HCM2-01", "공통수학2 > 도형"],
]);

// 프롬프트 번호(앞 11·12·13 → 1·2·3, 대상 21 → 4)로 응답을 만든다.
const reply = (...pairs: [number, number][]) => JSON.stringify({ edges: pairs.map(([before, after]) => ({ before, after })) });
const isFind = (system: string) => system.includes("후보를 모으는 단계");

type Call = { model: "gemini" | "claude"; stage: "find" | "verify"; user: string; system: string };

// 단계별 응답 목록을 차례로 돌려준다. 마지막 응답은 되풀이한다.
function fake(r: { gemini: { find: string[]; verify?: string[] }; claude: { find: string[]; verify?: string[] }; jev?: Record<number, boolean | null> }) {
  const calls: Call[] = [];
  const jevCalls: [number, number][] = [];
  const model = (name: "gemini" | "claude") => async (user: string, system: string) => {
    const stage = isFind(system) ? "find" : "verify";
    const n = calls.filter((c) => c.model === name && c.stage === stage).length;
    calls.push({ model: name, stage, user, system });
    const list = r[name][stage] ?? [];
    assert.ok(list.length, `${name} ${stage} 호출은 예상에 없습니다`);
    return list[Math.min(n, list.length - 1)];
  };
  const deps: CrossDeps = {
    gemini: model("gemini"),
    claude: model("claude"),
    jev: async (prior, target) => {
      jevCalls.push([prior.id, target.id]);
      return r.jev?.[prior.id] ?? null;
    },
  };
  return { deps, calls, jevCalls };
}

const empty = { unitId: "L4-HCM2-01", candidates: 0, agreed: [], review: [], jevNone: 0, undecided: 0 };
const judge = (deps: CrossDeps, priors = PRIORS) => judgeCross("L4-HCM2-01", priors, TARGETS, PATHS, deps);

test("judgeCross: 둘이 고르면 합의, 갈리면 JEV 가 정한다", async () => {
  const f = fake({
    gemini: { find: [reply([1, 4], [2, 4])], verify: [reply([1, 4], [2, 4])] },
    claude: { find: [reply([3, 4])], verify: [reply([1, 4])] },
    jev: { 12: true },
  });
  assert.deepEqual(await judge(f.deps), {
    ...empty,
    candidates: 3,
    agreed: [[11, 21]],
    review: [{ edge: [12, 21], gemini: true, claude: false }],
  });
  assert.deepEqual(f.jevCalls, [[12, 21]]);
});

test("judgeCross: 첫 단계는 제목만, 확인 단계는 후보 쌍과 그 개념 본문만 보낸다", async () => {
  const f = fake({ gemini: { find: [reply([1, 4])], verify: [reply()] }, claude: { find: [reply()], verify: [reply()] } });
  await judge(f.deps);
  const find = f.calls.find((c) => c.stage === "find")!;
  for (const s of ["[앞에서 배운 개념]", "[대상 단원의 개념]", "공통수학1 > 다항식", "L4-HCM1-02", "공통수학2 > 도형", "3. 개념13", "4. 개념21"]) {
    assert.ok(find.user.includes(s), s);
  }
  assert.ok(!find.user.includes("본문"));
  const verify = f.calls.find((c) => c.stage === "verify")!;
  for (const s of ["before 1, after 4", "1. 개념11", "본문11", "4. 개념21", "본문21"]) assert.ok(verify.user.includes(s), s);
  assert.ok(!verify.user.includes("개념12"));
  for (const c of [find, verify]) assert.ok(c.system.endsWith('선후관계가 없으면 {"edges":[]}'));
});

test("judgeCross: JEV 가 아니라고 하면 jevNone, 실패하면 undecided", async () => {
  const f = fake({
    gemini: { find: [reply([1, 4], [2, 4])], verify: [reply([1, 4], [2, 4])] },
    claude: { find: [reply()], verify: [reply()] },
    jev: { 11: false, 12: null },
  });
  assert.deepEqual(await judge(f.deps), { ...empty, candidates: 2, jevNone: 1, undecided: 1 });
});

test("judgeCross: 후보가 없으면 확인 단계를 부르지 않는다", async () => {
  const f = fake({ gemini: { find: [reply()] }, claude: { find: [reply()] } });
  assert.deepEqual(await judge(f.deps), empty);
  assert.equal(f.calls.filter((c) => c.stage === "verify").length, 0);
});

test("judgeCross: 방향이 거꾸로이거나 같은 쪽끼리인 쌍은 후보에 넣지 않는다", async () => {
  const f = fake({ gemini: { find: [reply([4, 1], [1, 2])] }, claude: { find: [reply([4, 3])] } });
  assert.deepEqual(await judge(f.deps), empty);
});

test("judgeCross: 확인 단계에서 후보에 없는 쌍은 버린다", async () => {
  const f = fake({
    gemini: { find: [reply([1, 4])], verify: [reply([1, 4], [2, 4])] },
    claude: { find: [reply()], verify: [reply([1, 4], [2, 4])] },
  });
  assert.deepEqual(await judge(f.deps), { ...empty, candidates: 1, agreed: [[11, 21]] });
});

test("judgeCross: 확인은 40쌍씩 나누고 번호는 그대로 쓴다", async () => {
  const priors = Array.from({ length: 41 }, (_, i) => concept(101 + i, "L4-HCM1-01"));
  const all = priors.map((_, i): [number, number] => [i + 1, 42]);
  // 모든 묶음에 전체 쌍으로 답해도 그 묶음의 후보만 남는다
  const f = fake({ gemini: { find: [reply(...all)], verify: [reply(...all)] }, claude: { find: [reply()], verify: [reply(...all)] } });
  const r = await judge(f.deps, priors);
  assert.equal(r.candidates, 41);
  assert.deepEqual(r.agreed, priors.map((p) => [p.id, 21]));
  const verifies = f.calls.filter((c) => c.model === "gemini" && c.stage === "verify");
  assert.equal(verifies.length, 2);
  assert.ok(verifies[1].user.includes("before 41, after 42"));
  assert.ok(!verifies[1].user.includes("before 40, after 42"));
  assert.ok(!verifies[1].user.includes("본문101\n"));
});

test("judgeCross: 깨진 JSON 은 한 번 다시 요청한다", async () => {
  const f = fake({ gemini: { find: ["모름", reply([1, 4])], verify: [reply([1, 4])] }, claude: { find: [reply()], verify: ["모름", reply([1, 4])] } });
  assert.deepEqual(await judge(f.deps), { ...empty, candidates: 1, agreed: [[11, 21]] });
});

test("judgeCross: 깨진 JSON 이 두 번이면 실패한다", async () => {
  const f = fake({ gemini: { find: [reply([1, 4])] }, claude: { find: ["모름"] } });
  await assert.rejects(judge(f.deps), /Claude 응답이 올바른 JSON 이 아닙니다/);
});

test("judgeCross: 한 모델이 오류를 내면 다른 모델 답만으로 정하지 않는다", async () => {
  const f = fake({ gemini: { find: [reply([1, 4])] }, claude: { find: [reply()] } });
  f.deps.gemini = async () => {
    throw new Error("Gemini 장애");
  };
  await assert.rejects(judge(f.deps), /Gemini 장애/);
});

test("judgeCross: 앞 개념이 없으면 모델을 부르지 않는다", async () => {
  const f = fake({ gemini: { find: [] }, claude: { find: [] } });
  assert.deepEqual(await judge(f.deps, []), empty);
  assert.equal(f.calls.length, 0);
});

test("judgeCross: 후보는 대상·앞 개념 순으로 정렬해 확인한다", async () => {
  const targets = [concept(21, "L4-HCM2-01"), concept(22, "L4-HCM2-01")];
  const run = async (gemini: [number, number][], claude: [number, number][]) => {
    const f = fake({ gemini: { find: [reply(...gemini)], verify: [reply()] }, claude: { find: [reply(...claude)], verify: [reply()] } });
    await judgeCross("L4-HCM2-01", PRIORS, targets, PATHS, f.deps);
    return f.calls.find((c) => c.stage === "verify")!.user;
  };
  const user = await run([[2, 5], [3, 4]], [[1, 5], [1, 4]]);
  assert.ok(user.startsWith("[후보 쌍]\nbefore 1, after 4\nbefore 3, after 4\nbefore 1, after 5\nbefore 2, after 5\n\n"), user);
  assert.equal(await run([[1, 4], [1, 5]], [[3, 4], [2, 5]]), user);
});

// 실제 API 는 부르지 않는다. fetch 를 바꿔 요청 형식과 응답 해석만 본다.
test("defaultCrossDeps: JEV 선택과 토큰 사용량", async (t) => {
  process.env.GEMINI_API_KEY = "fake";
  process.env.ANTHROPIC_API_KEY = "fake";
  process.env.JEV_API_KEY = "fake";
  let choice = "prereq";
  let jevBody: { questions: { order: { criteria: Record<string, string> } } } | undefined;
  t.mock.method(globalThis, "fetch", async (input: string | URL | Request, init?: RequestInit) => {
    const url = input instanceof Request ? input.url : String(input);
    const json = (body: unknown) => new Response(JSON.stringify(body), { headers: { "content-type": "application/json" } });
    if (url.includes("generativelanguage")) {
      return json({
        candidates: [{ content: { parts: [{ text: reply() }] } }],
        usageMetadata: { promptTokenCount: 10, candidatesTokenCount: 3, thoughtsTokenCount: 2 },
      });
    }
    if (url.includes("/v1/messages")) {
      return json({ type: "message", content: [{ type: "text", text: reply() }], usage: { input_tokens: 7, output_tokens: 4 } });
    }
    jevBody = JSON.parse(String(init?.body));
    return json({ answers: { order: { choice } } });
  });
  const usage: Usage[] = [];
  const deps = defaultCrossDeps(PATHS, (u) => usage.push(u));
  assert.equal(await deps.gemini("u", "s"), reply());
  assert.equal(await deps.claude("u", "s"), reply());
  assert.deepEqual(usage.map((u) => [u.input, u.output]), [[10, 5], [7, 4]]);
  assert.equal(await deps.jev(PRIORS[0], TARGETS[0]), true);
  assert.deepEqual(Object.keys(jevBody!.questions.order.criteria), ["prereq", "none"]);
  choice = "none";
  assert.equal(await deps.jev(PRIORS[0], TARGETS[0]), false);
  choice = "?";
  assert.equal(await deps.jev(PRIORS[0], TARGETS[0]), null);
});

test("defaultCrossDeps: JEV 에는 단원 이름을 넘기고, 이름이 없으면 단원 id", async (t) => {
  process.env.JEV_API_KEY = "fake";
  const states: string[] = [];
  t.mock.method(globalThis, "fetch", async (_: unknown, init?: RequestInit) => {
    states.push(JSON.parse(String(init?.body)).state);
    return new Response(JSON.stringify({ answers: { order: { choice: "none" } } }));
  });
  await defaultCrossDeps(PATHS).jev(PRIORS[0], TARGETS[0]);
  assert.ok(states[0].includes("unit: 공통수학1 > 다항식\n"), states[0]);
  assert.ok(states[0].includes("unit: 공통수학2 > 도형\n"), states[0]);
  await defaultCrossDeps(new Map()).jev(PRIORS[0], TARGETS[0]);
  assert.ok(states[1].includes("unit: L4-HCM1-01\n"), states[1]);
});

test("defaultCrossDeps: JEV 가 HTTP 400 이면 미정", async (t) => {
  process.env.JEV_API_KEY = "fake";
  const fetched = t.mock.method(globalThis, "fetch", async () => new Response("bad request", { status: 400 }));
  assert.equal(await defaultCrossDeps(PATHS).jev(PRIORS[0], TARGETS[0]), null);
  assert.equal(fetched.mock.callCount(), 1);
});

test("defaultCrossDeps: JEV 키가 없으면 부르지 않고 미정", async (t) => {
  delete process.env.JEV_API_KEY;
  delete process.env.JEV_KEY;
  const fetched = t.mock.method(globalThis, "fetch", async () => new Response("{}"));
  assert.equal(await defaultCrossDeps(PATHS).jev(PRIORS[0], TARGETS[0]), null);
  assert.equal(fetched.mock.callCount(), 0);
});

test("defaultCrossDeps: 사용량이 없는 응답은 0 으로 세지 않고 경고한다", async (t) => {
  process.env.GEMINI_API_KEY = "fake";
  process.env.ANTHROPIC_API_KEY = "fake";
  t.mock.method(globalThis, "fetch", async (input: string | URL | Request) => {
    const url = input instanceof Request ? input.url : String(input);
    const body = url.includes("generativelanguage")
      ? { candidates: [{ content: { parts: [{ text: reply() }] } }] }
      : { type: "message", content: [{ type: "text", text: reply() }] };
    return new Response(JSON.stringify(body), { headers: { "content-type": "application/json" } });
  });
  const warn = t.mock.method(console, "warn", () => {});
  const usage: Usage[] = [];
  const deps = defaultCrossDeps(PATHS, (u) => usage.push(u));
  assert.equal(await deps.gemini("u", "s"), reply());
  assert.equal(await deps.claude("u", "s"), reply());
  assert.deepEqual(usage, []);
  assert.equal(warn.mock.callCount(), 2);
});
