# 단원을 넘는 개념 선수관계 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 고등 7과목 개념 사이의 단원 간 직접 선수관계를 두 모델로 판정해 제안하고, 모든 관계를 사람이 승인한 뒤에만 저장한다.

**Architecture:** 범위 계산·판정 비교·저장 계획·채점은 순수 함수(`src/lib/conceptCross.ts`)에 두고, 모델 호출과 SQL 은 서버 모듈(`src/lib/server/conceptCross.ts`)에 둔다. 기존 `conceptOrder` 의 모델 호출 함수를 다시 쓴다. 시험 적용은 저장하지 않는 CLI, 전체 실행과 승인은 `/utilities` 화면으로 한다.

**Tech Stack:** Next.js 라우트 핸들러, TypeScript, pg, `node --test`. 새 패키지는 없다.

**Spec:** [설계 문서](../specs/2026-12-27-cross-unit-concept-prereqs-design.md)

## Global Constraints

- 대상은 `^L4-H(CM1|CM2|ALG|CAL1|PS|CAL2|GEO)-\d+$` 단원의 활성·주 연결 개념(`is_active AND is_primary`)뿐이다.
- 선수 후보 과목: CM1 없음, CM2 ← CM1, ALG·PS·GEO ← CM1·CM2, CAL1 ← CM1·CM2·ALG, CAL2 ← CM1·CM2·ALG·CAL1. 같은 과목은 앞 단원만.
- 모든 관계는 사람이 승인한 뒤에만 저장한다. `judged_by` 는 두 모델 합의면 `concept-cross:agree`, 아니면 `concept-cross:jev`.
- `concept-cross:*` 가 아닌 기존 관계는 고치거나 지우지 않는다.
- 시험 적용 기준은 재현율 80% 이상. 모두 사람이 승인하므로 정밀도는 통과 기준이 아니다. 유료 실행과 실제 DB 저장은 단계마다 사용자 승인을 받는다.
- 파일을 추가하는 작업은 같은 변경에서 `docs/COMPONENTS.md` 도 고친다.
- 라우트·화면 코드를 쓰기 전에 `web/node_modules/next/dist/docs/` 의 해당 안내를 읽는다(`web/AGENTS.md`).
- 명령은 모두 `web/` 에서 실행한다. 작업 브랜치는 `feat/cross-unit-concept-prereqs`.

## Review Focus

1. 사람이 거절한 쌍에 다음 실행에서 두 모델이 합의함 → 거절을 우선하고 저장하지 않는다. (Task 2)
2. 새 관계가 기존 관계와 합쳐져 순환을 만듦 → 저장하지 않고 개수로 알린다. (Task 2)
3. 승인을 기다리는 사이 다른 관계가 추가돼 순환·중복이 됨 → 승인 시점에 다시 검사하고 저장하지 않는다. (Task 4)
4. 모델 하나가 실패하거나 깨진 JSON 을 줌 → 그 단원은 실패로 끝나고 기존 관계는 그대로 남는다. (Task 3)
5. 같은 단원을 두 번 실행함 → 관계와 대기 목록이 중복되지 않는다. (Task 4)

---

### Task 1: 비교 범위와 판정 비교

**Files:**
- Create: `web/src/lib/conceptCross.ts`
- Test: `web/src/lib/conceptCross.test.ts`
- Modify: `web/package.json` (`test:concept-cross`), `docs/COMPONENTS.md`

**Interfaces:**
- Consumes: `Edge` (`./conceptOrder.ts`, 상대 경로와 `.ts` 확장자로 import)
- Produces:
  - `isCrossUnit(unitId: string): boolean`
  - `sortCrossUnits(unitIds: string[]): string[]` — CM1, CM2, ALG, CAL1, PS, CAL2, GEO 순, 과목 안은 번호순
  - `priorUnits(unitId: string, all: string[]): string[]` — 위 순서로 정렬
  - `type CrossDispute = { edge: Edge; gemini: boolean; claude: boolean }`
  - `unionPairs(a: Edge[], b: Edge[]): Edge[]` — 중복 제거
  - `compareCross(candidates: Edge[], gemini: Edge[], claude: Edge[]): { agreed: Edge[]; disputes: CrossDispute[] }`

- [ ] **Step 1: 실패하는 테스트 작성**

```ts
const ALL = ["L4-HCAL1-01", "L4-HGEO-01", "L4-HCM2-06", "L4-HCM1-01", "L4-HALG-06", "L4-HPS-01", "L4-HCAL1-04", "L4-HCAL2-01"];

test("priorUnits: 미적분Ⅰ은 공통 수학1·2, 대수, 같은 과목 앞 단원을 본다", () => {
  assert.deepEqual(priorUnits("L4-HCAL1-04", ALL), ["L4-HCM1-01", "L4-HCM2-06", "L4-HALG-06", "L4-HCAL1-01"]);
});
test("priorUnits: 확률과 통계·기하는 공통 수학만, 공통 수학1 첫 단원은 없음", () => {
  assert.deepEqual(priorUnits("L4-HPS-01", ALL), ["L4-HCM1-01", "L4-HCM2-06"]);
  assert.deepEqual(priorUnits("L4-HGEO-01", ALL), ["L4-HCM1-01", "L4-HCM2-06"]);
  assert.deepEqual(priorUnits("L4-HCM1-01", ALL), []);
});
test("isCrossUnit: 중등·논술 단원은 대상이 아니다", () => {
  assert.equal(isCrossUnit("L4-HCAL2-01"), true);
  assert.equal(isCrossUnit("L3-MID2-05"), false);
  assert.equal(isCrossUnit("L4-ESSAY-01"), false);
});
test("compareCross: 후보에 없는 쌍은 버리고, 둘 다 고르면 합의, 하나면 분쟁, 둘 다 아니면 제외", () => {
  const r = compareCross([[1, 9], [2, 9], [3, 9]], [[1, 9], [2, 9], [7, 9]], [[1, 9]]);
  assert.deepEqual(r, { agreed: [[1, 9]], disputes: [{ edge: [2, 9], gemini: true, claude: false }] });
});
```

`unionPairs([[1,2],[1,2]], [[1,2],[3,4]])` 이 `[[1,2],[3,4]]` 인 테스트도 둔다.

- [ ] **Step 2:** `package.json` 에 `"test:concept-cross": "node --disable-warning=ExperimentalWarning --experimental-strip-types --import ./src/test/register.mjs --test \"src/lib/conceptCross.test.ts\" \"src/lib/server/conceptCross*.test.ts\""` 를 넣고 `npm run test:concept-cross` 실행. Expected: `conceptCross.ts` 가 없어 FAIL.
- [ ] **Step 3:** Interfaces 의 함수를 구현한다. 과목 순서와 후보 과목은 상수 표 하나에 둔다.
- [ ] **Step 4:** `npm run test:concept-cross`. Expected: PASS.
- [ ] **Step 5:** `docs/COMPONENTS.md` 에 `conceptCross` 를 추가하고 커밋: `feat(kg): 단원 간 개념 비교 범위와 판정 비교`

### Task 2: 저장 계획과 채점

**Files:**
- Modify: `web/src/lib/conceptCross.ts`, `web/src/lib/conceptCross.test.ts`

**Interfaces:**
- Produces:
  - `planCross(i: { existing: Edge[]; agreed: Edge[]; review: Edge[]; rejected: Edge[] }): { insert: Edge[]; pending: Edge[]; cycles: Edge[]; redundant: Edge[]; skippedRejected: Edge[] }`
  - `checkEdge(existing: Edge[], e: Edge): "ok" | "cycle" | "redundant"` — 같은 관계가 이미 있어도 `redundant`
  - `scoreCross(proposed: Edge[], gold: Edge[]): { found: number; recall: number; missed: Edge[] }`

`existing` 은 다시 실행할 대상 단원의 `concept-cross:agree` 를 뺀 전체 관계다.

- [ ] **Step 1: 실패하는 테스트 작성**

```ts
const base = { existing: [], agreed: [], review: [], rejected: [] };
test("planCross: 합의는 저장, JEV 결정은 대기", () => {
  const r = planCross({ ...base, agreed: [[1, 9]], review: [[2, 9]] });
  assert.deepEqual([r.insert, r.pending], [[[1, 9]], [[2, 9]]]);
});
test("planCross: 기존 관계와 합쳐 순환이면 뺀다", () => {
  const r = planCross({ ...base, existing: [[9, 5], [5, 1]], agreed: [[1, 9]] });
  assert.deepEqual([r.insert, r.cycles], [[], [[1, 9]]]);
});
test("planCross: 거쳐 이어지는 관계는 넣는 순서와 상관없이 뺀다", () => {
  for (const agreed of [[[1, 9], [1, 5]], [[1, 5], [1, 9]]] as Edge[][]) {
    const r = planCross({ ...base, existing: [[5, 9]], agreed });
    assert.deepEqual([r.insert, r.redundant], [[[1, 5]], [[1, 9]]]);
  }
});
test("planCross: 사람이 거절한 쌍은 모델이 합의해도 넣지 않는다", () => {
  const r = planCross({ ...base, agreed: [[1, 9]], review: [[2, 9]], rejected: [[1, 9], [2, 9]] });
  assert.deepEqual([r.insert, r.pending, r.skippedRejected], [[], [], [[1, 9], [2, 9]]]);
});
test("planCross: 승인 전 관계를 근거로 합의 관계를 빼지 않는다", () => {
  const r = planCross({ ...base, existing: [[5, 9]], agreed: [[1, 9]], review: [[1, 5]] });
  assert.deepEqual([r.insert, r.pending], [[[1, 9]], [[1, 5]]]);
});
test("checkEdge", () => {
  assert.equal(checkEdge([[1, 2], [2, 3]], [3, 1]), "cycle");
  assert.equal(checkEdge([[1, 2], [2, 3]], [1, 3]), "redundant");
  assert.equal(checkEdge([[1, 2]], [2, 3]), "ok");
});
test("scoreCross", () => {
  assert.deepEqual(scoreCross([[1, 9], [2, 9]], [[1, 9], [3, 9]]), { found: 1, recall: 0.5, missed: [[3, 9]] });
});
```

- [ ] **Step 2:** `npm run test:concept-cross`. Expected: `planCross` export 가 없어 FAIL.
- [ ] **Step 3:** 구현한다. `planCross` 순서: 거절 제거 → 합의 관계를 순환 검사하며 추가 → 전체 그래프에서 자신을 뺀 다른 경로가 있는 합의 관계 제거 → 남은 그래프에 대해 `review` 를 하나씩 `checkEdge`. 대기 관계끼리는 서로 영향을 주지 않는다.
- [ ] **Step 4:** `npm run test:concept-cross`. Expected: PASS.
- [ ] **Step 5:** 커밋: `feat(kg): 단원 간 선수관계 저장 계획과 채점`

### Task 3: 두 단계 모델 판정

**Files:**
- Modify: `web/src/lib/server/conceptOrder.ts` (모델 호출 함수만 공개, 동작은 유지)
- Create: `web/src/lib/server/conceptCross.ts`
- Test: `web/src/lib/server/conceptCross.test.ts`
- Modify: `docs/COMPONENTS.md` (`serverConceptCross`)

**Interfaces:**
- `conceptOrder.ts` 변경:
  - `type Usage = { model: string; input: number; output: number }`
  - `export askClaude(user: string, system?: string, onUsage?: (u: Usage) => void): Promise<string>`, `askGemini` 도 같다. `system` 기본값은 기존 `SYSTEM_PROMPT`.
  - `JEV_URL`, `STATEMENT_MAX`, `JEV_CONCURRENCY` 를 export.
- `conceptCross.ts` 가 내보내는 것:
  - `type CrossConcept = { id: number; unitId: string; title: string; statement: string }`
  - `type CrossDeps = { gemini(user: string, system: string): Promise<string>; claude(user: string, system: string): Promise<string>; jev(prior: CrossConcept, target: CrossConcept): Promise<boolean | null> }`
  - `type CrossJudgement = { unitId: string; candidates: number; agreed: Edge[]; review: CrossDispute[]; jevNone: number; undecided: number }` (`Edge` 는 개념 id)
  - `judgeCross(unitId: string, priors: CrossConcept[], targets: CrossConcept[], paths: Map<string, string>, deps: CrossDeps): Promise<CrossJudgement>`
  - `defaultCrossDeps(onUsage?: (u: Usage) => void): CrossDeps`

두 단계 모두 기존 응답 형식 `{"edges":[{"before":n,"after":m}]}` 과 `parseEdges` 를 쓴다. 번호는 앞 개념 1..n, 대상 개념 n+1..n+m 이고, `before <= n < after` 가 아닌 쌍은 버린다.

시스템 프롬프트의 고정 문구:

```
[후보 찾기]
당신은 한국 2022 개정 수학 교육과정 전문가입니다. [앞에서 배운 개념]과 [대상 단원의 개념] 제목을 보고, 대상 개념을 배우는 데 직접 필요한 앞 개념을 고르세요.
- before 는 앞에서 배운 개념, after 는 대상 단원의 개념 번호입니다.
- 이 단계는 후보를 모으는 단계이므로, 필요할 가능성이 높으면 넣으세요.
- 주제만 비슷한 쌍은 넣지 마세요.

[확인]
당신은 한국 2022 개정 수학 교육과정 전문가입니다. 후보 쌍마다 개념 내용을 읽고, 직접 선수관계인 쌍만 남기세요.
- 기준: before 를 모르면 after 의 정의·공식·증명을 이해할 수 없다.
- 관련이 있거나 알면 도움이 되는 정도면 제외하세요.
- 다른 개념을 거쳐 이어지는 간접 관계는 제외하세요.
- 후보에 없는 쌍을 만들지 마세요.
```

두 프롬프트 끝에 기존 `SYSTEM_PROMPT` 의 JSON 형식 안내 세 줄을 붙인다.

- [ ] **Step 1: 실패하는 테스트 작성** — 가짜 `CrossDeps` 로 확인한다. 앞 개념 id 11·12·13, 대상 id 21.

| 테스트 | 조건 | 기대 |
|---|---|---|
| 합의와 분쟁 | 후보 찾기: Gemini 11·12, Claude 13. 확인: Gemini 11·12, Claude 11. JEV 12 → true | `candidates` 3, `agreed` `[[11,21]]`, `review` `[{edge:[12,21],gemini:true,claude:false}]` |
| JEV 결과 | 분쟁 둘에 JEV 가 false, null | `jevNone` 1, `undecided` 1, `review` `[]` |
| 후보 없음 | 두 모델 모두 `{"edges":[]}` | 확인 단계 호출 0회, 모두 빈 결과 |
| 방향이 거꾸로 | 후보 찾기에서 before 가 대상 번호 | 후보에 넣지 않음 |
| 깨진 JSON 한 번 | 첫 응답 `"모름"`, 둘째 정상 | 정상 처리 |
| 깨진 JSON 두 번 | Claude 가 계속 `"모름"` | `/Claude 응답이 올바른 JSON 이 아닙니다/` 로 reject |
| 앞 개념 없음 | `priors` `[]` | 모델 호출 0회, 빈 결과 |

- [ ] **Step 2:** `npm run test:concept-cross`. Expected: FAIL.
- [ ] **Step 3:** 구현한다. 확인 단계는 후보 40쌍씩 나누고, 쌍 목록과 그 묶음에 나오는 개념의 본문(최대 `STATEMENT_MAX` 자)만 보낸다. JEV 는 기존 `askJev` 의 요청 형식을 따르되 선택지는 `prereq`·`none`, 실패는 `null`. 동시 호출은 `JEV_CONCURRENCY`.
- [ ] **Step 4:** `npm run test:concept-cross && node --experimental-strip-types --test src/lib/conceptOrder.test.ts && npx tsc --noEmit`. Expected: 모두 통과.
- [ ] **Step 5:** 커밋: `feat(kg): 단원 간 선수관계 두 단계 모델 판정`

### Task 4: 저장과 승인

**Files:**
- Create: `web/db/concept-cross-schema.sql`, `web/scripts/db-setup-concept-cross.mjs` (`db-setup-planner.mjs` 와 같은 구조)
- Modify: `web/src/lib/server/conceptCross.ts`, `web/package.json` (`db:concept-cross`), `docs/COMPONENTS.md`
- Test: `web/src/lib/server/conceptCrossStore.test.ts`

**Interfaces:**
- 표:

```sql
CREATE TABLE IF NOT EXISTS kg.concept_prerequisite_reviews (
  src_concept_id BIGINT NOT NULL REFERENCES kg.math_concepts (id) ON DELETE CASCADE,
  dst_concept_id BIGINT NOT NULL REFERENCES kg.math_concepts (id) ON DELETE CASCADE,
  gemini     BOOLEAN NOT NULL,
  claude     BOOLEAN NOT NULL,
  status     TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  decided_by TEXT,
  decided_at TIMESTAMPTZ,
  PRIMARY KEY (src_concept_id, dst_concept_id),
  CHECK (src_concept_id <> dst_concept_id)
);
```

- 함수 (`Db` 는 `query` 를 가진 pg client):
  - `loadCross(db: Db, unitId: string): Promise<{ priors: CrossConcept[]; targets: CrossConcept[] }>`
  - `listCrossUnits(): Promise<{ unitId: string; path: string; concepts: number }[]>` — 앞 단원이 있는 단원만, `sortCrossUnits` 순
  - `saveCross(db: Db, targetIds: number[], j: CrossJudgement): Promise<{ saved: number; pending: number; cyclesDropped: number; redundant: number; skippedRejected: number }>`
  - `listCrossReviews(db: Db): Promise<{ src: number; dst: number; srcTitle: string; dstTitle: string; srcPath: string; dstPath: string; gemini: boolean; claude: boolean }[]>` — 대기만
  - `decideCrossReview(db: Db, i: { src: number; dst: number; approve: boolean; actor: string }): Promise<"approved" | "rejected" | "cycle" | "redundant" | "not_found">`
  - `runCrossUnit(unitId: string): Promise<CrossResult>` — 읽기 → 판정 → 한 트랜잭션으로 저장 → `invalidateKgCache()`. `CrossResult` 는 `CrossJudgement` 의 개수와 `saveCross` 결과를 합친 것.

`saveCross` 와 `decideCrossReview` 는 트랜잭션 안에서 호출되며, 먼저 `pg_advisory_xact_lock(hashtext('kg.concept_prerequisites'))` 를 잡는다.

- [ ] **Step 1: 실패하는 테스트 작성** — `plannerService.test.ts` 처럼 `CROSS_TEST_PG_URL` 이 로컬 `*_test` DB 일 때만 실행한다. 필요한 `kg` 표만 테스트에서 만든다.

| 테스트 | 기대 |
|---|---|
| 같은 판정을 두 번 저장 | 관계 1개, 대기 1개 그대로 |
| 다시 실행에서 합의가 사라짐 | 그 대상 단원의 `concept-cross:agree` 만 지워지고 `concept-cross:jev`, `concept-order:agree`, `seed:concepts-essay` 는 남음 |
| 합의한 쌍이 이미 `seed:concepts-essay` 로 있음 | `judged_by` 가 바뀌지 않음 |
| 승인 | `concept-cross:jev` 로 저장, 상태 `approved`, `decided_by` 기록 |
| 거절 뒤 다시 실행 | 대기 목록과 관계에 나타나지 않음 |
| 승인 직전에 역방향 관계가 생김 | `cycle` 반환, 관계 저장 안 함, 상태 `pending` 유지 |
| 승인 직전에 거치는 경로가 생김 | `redundant` 반환, 관계 저장 안 함, 상태 `pending` 유지 |
| 없는 쌍 승인 | `not_found` |

- [ ] **Step 2:** `CROSS_TEST_PG_URL=postgres://127.0.0.1:5432/cross_test npm run test:concept-cross`. Expected: 저장 테스트 FAIL. 로컬 Postgres 가 없으면 건너뛰지 말고 사용자에게 알린다.
- [ ] **Step 3:** 구현한다. 저장은 `ON CONFLICT DO NOTHING`. 다시 실행할 때 그 대상의 `pending` 행은 지우고 새로 넣는다.
- [ ] **Step 4:** Step 2 명령을 다시 실행. Expected: PASS, 건너뜀 0.
- [ ] **Step 5:** 커밋: `feat(kg): 단원 간 선수관계 저장과 승인`

### Task 5: 시험 적용 (사용자 확인 지점)

**Files:**
- Create: `web/scripts/concept-cross-trial.ts`, `web/db/concept-cross-gold.json`
- Modify: `web/package.json` (`concept-cross:trial`), `docs/COMPONENTS.md`

**Interfaces:**
- Consumes: `loadCross`, `judgeCross`, `defaultCrossDeps`, `planCross`, `scoreCross`
- 정답 파일: `[{ "unitId": string, "src": number, "dst": number, "srcTitle": string, "dstTitle": string }]`
- CLI: `npm run concept-cross:trial -- --units L4-HCAL1-01,L4-HCAL1-03,L4-HCAL1-04 --out <dir>`. DB 는 `default_transaction_read_only=on` 으로 연결하고 `saveCross` 를 import 하지 않는다.

- [x] **Step 1:** 정답 22개를 모델 실행 전에 사용자가 확정했다(앞 개념 id>대상 개념 id): `63>156 392>156 1003>156 999>158 383>162 156>166 163>168 79>411 1039>171 970>171 346>173 168>173 323>1041 959>178 411>325 423>414 423>427 373>476 951>476 411>1040 81>1040 963>1042`
  - 재현율은 도달 가능성으로 센다. `scoreCross(proposed, gold, existing = [])` 로 바꿔, `existing` 과 `proposed` 를 합친 그래프에서 `src` 에서 `dst` 까지 이어지면 찾은 것이다. 기존 테스트는 그대로 통과해야 한다.
- [x] **Step 2:** CLI 를 만든다. 출력은 `proposals.csv`(앞 개념, 대상 개념, 두 단원 경로, 합의/JEV, 빈 `맞음` 칸)와 `summary.json`(재현율, 놓친 정답, 모델별 입력·출력 토큰, 호출 수, 52개 단원 기준 어림).
- [x] **Step 3:** 유료 호출이므로 사용자 승인을 받은 뒤 실행한다. Expected: 종료 코드 0, 전후 `SELECT count(*) FROM kg.concept_prerequisites` 가 같음.
- [x] **Step 4:** 사용자가 `맞음` 칸을 채우면 정밀도를 합의와 JEV 로 나눠 계산한다. 기준은 둘을 합친 값에 적용한다.
- [ ] **Step 5:** 기준에 못 미치면 멈추고 틀린 유형을 보고한다. 프롬프트를 고쳐 다시 잴 때는 같은 정답 파일을 쓴다.
  - 1차 결과: 재현율 14/22, 불합격. 사용자 승인으로 기준을 넓혀 재시험한다(설계 문서 '시험 적용'). 프롬프트에 정답 쌍이나 그 제목을 예로 넣지 않는다.
  - `judgement-<단원>.json` 에 후보마다 두 모델의 1·2단계 응답과 JEV 답을 남기고, `summary.json` 의 놓친 정답마다 탈락 단계를 적는다.
  - 재시험을 통과하면 새 단원 하나로 확인한다.
  - 재시험 결과: 정밀도 36/41, 재현율 16/20(정답에서 `373>476`, `1039>171` 제외). 정밀도 불합격. 사용자가 모두 승인 방식을 골라 Task 5b 로 저장 방식을 바꾼다.
- [ ] **Step 6:** 커밋: `feat(kg): 단원 간 선수관계 시험 적용 도구와 정답`

### Task 5b: 모두 승인 방식으로 저장 변경

**Files:**
- Modify: `web/src/lib/server/conceptCross.ts`, `web/src/lib/server/conceptCrossStore.test.ts`, `web/src/lib/server/conceptCross.test.ts`, `web/db/concept-cross-schema.sql`(머리 주석), `web/package.json`, `docs/COMPONENTS.md`
- Create: `web/scripts/concept-cross-import-scores.ts`

**Interfaces:**
- `saveCross(db, targetIds, j): Promise<{ pending: number; cyclesDropped: number; redundant: number; skippedRejected: number }>` — `kg.concept_prerequisites` 를 쓰지 않는다. 합의(둘 다 true)와 검토 쌍 중 거절되지 않았고 저장된 관계만 놓고 `checkEdge` 가 `ok` 인 쌍을 대기로 넣는다. 그 대상의 대기 행만 갈아 끼운다.
- `listCrossReviews(db): Promise<{ reviews: CrossReview[]; hidden: number }>` — 저장된 관계와 대기 쌍을 `planCross`(합의 → `agreed`, 나머지 → `review`)에 넣어 `insert` + `pending` 만 보인다. `hidden` 은 나머지 대기 쌍 수. 순서는 대상 단원(`sortCrossUnits`), 대상 개념 id, 앞 단원, 앞 개념 id.
- `decideCrossReview` — 승인하면 표의 두 표에 따라 `judged_by` 를 정한다. 반환값은 그대로.
- `undoCrossReview(db, { src, dst }): Promise<"undone" | "not_found">` — 승인·거절을 대기로 돌린다. 승인이었으면 그 쌍의 `concept-cross:*` 관계만 지운다.
- `CrossResult` 는 `saved` 없이 `saveCross` 결과를 담는다.
- `npm run concept-cross:import-scores -- --dir <시험 폴더> --actor <id> (--dry-run | --apply)` — 판정 파일들을 `saveCross` 로 넣고 `scores.txt`(`src>dst O|X 이유`)를 `decideCrossReview` 로 옮긴다. 한 트랜잭션이고, 하나라도 `not_found` 나 뜻밖의 결과면 모두 되돌린다. `--dry-run` 은 끝에 ROLLBACK 한다.

| 테스트 | 기대 |
|---|---|
| 판정 저장 | 관계 표는 그대로, 합의와 검토 쌍이 모두 대기 |
| 합의 쌍 승인 / 갈린 쌍 승인 | `concept-cross:agree` / `concept-cross:jev` |
| 승인한 뒤 다시 실행하고 합의가 사라짐 | 승인한 관계가 남음 |
| p→t1, p→t2 대기, t1→t2 저장됨 | p→t2 는 가려지고 `hidden` 1. p→t1 을 거절하면 p→t2 가 보임 |
| 승인 되돌리기 | 관계가 지워지고 다시 대기. `seed:concepts-essay` 관계는 지우지 않음 |
| 거절 되돌리기 | 다시 대기 |
| 점수 가져오기 | O 는 저장, X 는 거절. 두 번 실행해도 같음. `--dry-run` 은 아무것도 남기지 않음 |

- [ ] 커밋: `feat(kg): 단원 간 선수관계를 모두 사람이 승인한 뒤 저장`

### Task 6: API 와 화면

**Files:**
- Create: `web/src/app/api/concept-cross/route.ts`, `web/src/app/api/concept-cross/reviews/route.ts`, `web/src/components/ConceptCrossPanel.tsx`
- Modify: `web/src/app/utilities/page.tsx` ('개념 정렬' 줄 아래에 패널 추가), `docs/COMPONENTS.md`

**Interfaces:**
- `GET /api/concept-cross` → `{ units }`; `POST { unitId }` → `CrossResult`. `isCrossUnit` 이 아니면 400, 모델을 부른 뒤의 오류는 200 의 본문 `{ error }`.
- `GET /api/concept-cross/reviews` → `{ reviews, hidden }`; `POST { src, dst, approve }` → `{ status }`; `DELETE { src, dst }` → 결정 되돌리기. 정수·불리언이 아니면 400, `not_found` 는 404, `cycle`·`redundant` 는 409. `actor` 는 `session.user.id`. 결정과 되돌리기는 트랜잭션 안에서 하고, 승인하거나 되돌리면 COMMIT 뒤 `invalidateKgCache()`.
- 모든 핸들러는 `requireSession()` 으로 시작한다.

화면 문구:

```
연결  [미적분Ⅰ 전체 ▾]  [단원 간 개념 연결]  2/4 단원 · 미적분Ⅰ > 함수의 연속 — 승인 대기 9, 미정 1
승인 대기 34 (다른 후보로 이어져 가림 12)
  나중 · 접선의 방정식 (미적분Ⅰ > 도함수의 활용)  [내용 보기]
    먼저 · 직선의 방정식 (공통 수학2 > 직선의 방정식)  두 모델 합의  [내용 보기]  [승인] [거절]
    먼저 · 도함수 (미적분Ⅰ > 미분계수와 도함수)  Gemini 선수 · Claude 아님  [내용 보기]  [승인] [거절]
```

- 실행 대상은 과목 전체나 단원 하나를 고른다. 누르면 "유료 모델을 부릅니다. 단원 N개, 단원당 약 0.6달러(시험 기준)입니다. 실행할까요?" 로 확인받는다.
- 결정한 줄은 '승인함'·'거절함' 과 [되돌리기] 로 바뀌고, 목록은 다시 불러온다.
- 미정이 있으면 그 단원을 눈에 띄게 표시한다. JEV 장애로 대기 목록이 비었을 수 있다.
- 본문은 기존 개념 조회 API 와 `MathView` 를 쓴다.
- `cycle` 은 "순환이 생겨 저장하지 않았습니다.", `redundant` 는 "이미 다른 개념을 거쳐 이어져 있어 저장하지 않았습니다." 를 그 줄에 보인다.
- 중지와 단원별 실패 표시는 기존 '개념 정렬' 과 같게 한다.

- [ ] **Step 1:** 라우트와 패널을 구현한다.
- [ ] **Step 2:** `npm run test:concept-cross && npx tsc --noEmit && npm run lint`. Expected: 새 오류 없음.
- [ ] **Step 3:** `CROSS_TEST_PG_URL` 의 테스트 DB 에 대기 관계를 넣고 앱을 그 DB 로 띄워 승인, 거절, 순환 안내를 확인한다. '단원 간 개념 연결' 은 유료 호출이므로 누르지 않는다.
- [ ] **Step 4:** 커밋: `feat(utilities): 단원 간 개념 연결 실행과 승인 화면`

### Task 7: 단계별 적용 (단계마다 사용자 승인 뒤)

- [ ] **Step 1:** 기존 순환 14개 관계를 어떻게 할지 묻고, 표 생성과 채점 가져오기를 승인받는다.
- [ ] **Step 2:** `kg.concept_prerequisites` 를 파일로 내보낸 뒤 `npm run db:concept-cross`, `concept-cross:import-scores` 를 `--dry-run`, `--apply` 순으로 실행한다.
- [ ] **Step 3:** 유료 실행을 승인받아 미적분Ⅰ 의 남은 네 단원을 실행한다. 사용자가 목록을 승인한다.
- [ ] **Step 4:** 승인 비율과 실제 비용을 보고하고, 나머지 과목은 과목마다 승인받아 실행한다.
- [ ] **Step 5:** 확인: 기존 503개 관계가 그대로임, `concept-cross:*` 관계의 양쪽 단원이 비교 범위 안임, 새 관계가 순환을 만들지 않음, '함수의 극한' 으로 들어오는 관계가 1개 이상임.
