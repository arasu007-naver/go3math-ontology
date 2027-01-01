# Stage 1 (`p2u`: 5권 교재 → 2022 개정 대단원 재할당) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 5권 기본 교재(`수학독본`, `이론수학대전`, `증명수학`, `알파테크닉 I`, `알파테크닉 II`, 총 3,989문항)를 2022 개정 교육과정 대단원(또는 `OUT_OF_CURRICULUM`)으로 자동 분류해 `kg.unit_routing_reviews`에 적재하고, `/utilities`에서 검수·승인한 뒤 기존 수동 엣지를 보호하며 `kg.problem_unit_edges`에 안전하게 일괄 반영한다.

**Architecture:** `p2c`·`concept-cross`와 동일한 2-레이어(순수 로직 `src/lib/p2u/` + DB/LLM 서버 어댑터 `src/lib/p2u/server/`)로 구성한다. 배치 CLI(`npm run p2u`)가 Gemini + Claude + JEV로 단원 분류 제안을 `kg.unit_routing_reviews`에 저장하고, `/utilities`의 `UnitRoutingPanel`이 `auto_ready` 일괄 승인 및 `needs_review` 개별 검수·단원 변경 후 트랜잭션 일괄 반영을 실행한다.

**Tech Stack:** TypeScript (Node `--experimental-strip-types`), PostgreSQL (`pg`), Next.js App Router, React 19, `zod`, `node:test`, 기존 LLM 어댑터(`GEMINI_API_KEY`, `ANTHROPIC_API_KEY`, JEV API).

**Spec:** `docs/superpowers/specs/2027-01-01-five-books-unit-then-concept-design.md` (§4 1단계 설계)

## Global Constraints

- 대상 교재 5권 고정: `수학독본`, `이론수학대전`, `증명수학`, `알파테크닉 I`, `알파테크닉 II` (`kg.problems.is_active = true`).
- 수동 편집·전이 보호: `source IN ('problem-transfer', 'concept-to-unit-transfer', 'candidate-transfer', 'unit-transfer')` 또는 `meta->>'handEdited' = 'true'`인 문항의 엣지는 기본 스킵하며 절대 덮어쓰지 않는다.
- AI 무인 DB 덮어쓰기 금지: 배치는 `kg.unit_routing_reviews`에만 `status = 'pending'`으로 기록하고, `kg.problem_unit_edges` / `kg.problem_concept_edges` 변경은 승인(`approved`) 후 `apply` 단계에서만 수행한다.
- 분류 대상 단원: `L4-H*`(고등 52개 대단원), `L3-MID*`(중등 대단원), `OUT_OF_CURRICULUM` (`curriculum_fit`: `standard | advanced | out_of_curriculum`).
- 합의 기준: 두 모델이 같은 `unitId` 합의 + 평균 `confidence >= 0.85` + `curriculumFit !== 'out_of_curriculum'` → `review_bucket = 'auto_ready'`; 그 외(불일치 JEV 중재, `out_of_curriculum`, 저신뢰도) → `review_bucket = 'needs_review'`.
- 기존 자동 개념 엣지 정리: `apply` 시 다른 단원으로 이동된 문항의 `source = 'suhak-dokbon-v1'` 개념 엣지만 soft-supersede(`is_active = false, superseded_at = now()`)한다.
- 모든 반영 후 `invalidateKgCache()` 호출 및 `kg.work_log` 기록. 새 파일 추가 시 `docs/COMPONENTS.md` 갱신.

## Review Focus

- **이미 승인·거절된 문항 재실행**: `p2u` 배치를 다시 돌려도 `status IN ('approved', 'rejected', 'applied')` 행을 덮어쓰거나 `pending`으로 되돌리지 않아야 한다 → Task 3 테스트로 고정.
- **수동 전이 엣지 혼합 문항**: 같은 문항에 `suhak-dokbon-v1` 엣지와 수동 전이(`candidate-transfer` 등) 엣지가 공존하면 수동 엣지가 있는 문항은 `conflict`로 스킵되어야 한다 → Task 2 테스트로 고정.
- **`OUT_OF_CURRICULUM` 승인 반영**: 새 단원 엣지를 INSERT하지 않고 기존 `L4-H*` 단원 엣지와 `suhak-dokbon-v1` 개념 엣지만 비활성화해야 한다 → Task 2 & Task 3 테스트로 고정.
- **대상 단원 이미 존재(병합)**: `proposed_unit_id`에 이미 활성 `problem_unit_edges`가 있으면 UNIQUE 제약(`problem_unit_active_uidx`) 충돌 없이 기존 엣지를 유지(merged)하고 타 단원 엣지만 비활성화해야 한다 → Task 2 & Task 3 테스트로 고정.
- **세션 미인증·잘못된 `unitId` 입력**: `/api/p2u/*` 라우트는 세션 없으면 401, 유효하지 않은 `unitId`나 빈 승인 목록은 400을 반환해야 한다 → Task 4 테스트로 고정.

---

## File Structure

- `web/db/p2u-schema.sql` — `kg.unit_routing_reviews` 테이블 및 인덱스 DDL (멱등)
- `web/scripts/db-setup-p2u.mjs` — `p2u-schema.sql` 적용 스크립트 (`npm run db:p2u`)
- `web/src/lib/p2u/types.ts` — 5권 상수, 입력/모델 출력/합의/리뷰/반영 타입
- `web/src/lib/p2u/prompt.ts` — 2022 개정 대단원 목록 포맷터, 시스템 프롬프트, JSON 스키마, JEV 중재 프롬프트
- `web/src/lib/p2u/decide.ts` — 두 모델 합의·신뢰도·`auto_ready`/`needs_review` 버킷 결정 순수 함수
- `web/src/lib/p2u/apply.ts` — 수동 엣지 보호, `OUT_OF_CURRICULUM` 비활성화, 단원 병합/이동, `suhak-dokbon-v1` 개념 엣지 해제 계획 순수 함수
- `web/src/lib/p2u/server/store.ts` — 대상 문항 조회, 단원 목록 로드, `kg.unit_routing_reviews` UPSERT/조회/결정 저장
- `web/src/lib/p2u/server/runner.ts` — Gemini + Claude + JEV 호출 오케스트레이션 (realtime + batch 드라이런 지원)
- `web/src/lib/p2u/server/applyExec.ts` — `apply.ts` 계획을 PG 트랜잭션으로 실행 + `invalidateKgCache()` + `writeWorkLog`
- `web/src/lib/p2u/server/main.ts` & `web/scripts/p2u.ts` — CLI 파서 및 실행 진입점 (`npm run p2u`)
- `web/src/app/api/p2u/reviews/route.ts` — 리뷰 목록·요약 조회 `GET`
- `web/src/app/api/p2u/reviews/decide/route.ts` — 단건 결정(승인/단원변경/거절) 및 과목별 `auto_ready` 일괄 승인 `POST`
- `web/src/app/api/p2u/apply/route.ts` — 승인분 DB 일괄 반영 `POST`
- `web/src/components/UnitRoutingPanel.tsx` — `/utilities` 내 `'교재 단원 재할당'` 검수·승인·반영 UI 패널

---

### Task 1: `kg.unit_routing_reviews` 스키마 및 DB 셋업 스크립트

**Files:**
- Create: `web/db/p2u-schema.sql`
- Create: `web/scripts/db-setup-p2u.mjs`
- Modify: `web/package.json`

**Interfaces:**
- Produces: `kg.unit_routing_reviews` 테이블 (`problem_id` PK, `current_unit_ids` jsonb, `proposed_unit_id` text, `override_unit_id` text, `curriculum_fit` text, `out_reason` text, `confidence` real, `gemini_unit_id` text, `claude_unit_id` text, `judged_by` text, `reason` text, `review_bucket` text, `status` text, `reviewed_by` text, `reviewed_at` timestamptz, `applied_at` timestamptz, `created_at` timestamptz, `updated_at` timestamptz) 및 `npm run db:p2u` 스크립트.

- [ ] **Step 1: `web/db/p2u-schema.sql` 작성**

`CREATE TABLE IF NOT EXISTS kg.unit_routing_reviews (...)` 및 `status`, `review_bucket`, `proposed_unit_id` 인덱스를 멱등하게 정의한다.
`curriculum_fit CHECK (curriculum_fit IN ('standard', 'advanced', 'out_of_curriculum'))`,
`review_bucket CHECK (review_bucket IN ('auto_ready', 'needs_review'))`,
`status CHECK (status IN ('pending', 'approved', 'rejected', 'applied'))`.

- [ ] **Step 2: `web/scripts/db-setup-p2u.mjs` 작성 및 `web/package.json`에 `"db:p2u"`, `"p2u"`, `"test:p2u"` 스크립트 추가**

`web/scripts/db-setup-concept-cross.mjs` 패턴을 그대로 따른다.

- [ ] **Step 3: 스키마 SQL 문법 및 스크립트 로드 확인**

Run: `node --check web/scripts/db-setup-p2u.mjs`
Expected: exit code 0

- [ ] **Step 4: Commit**

```bash
git add web/db/p2u-schema.sql web/scripts/db-setup-p2u.mjs web/package.json
git commit -m "feat(p2u): add unit_routing_reviews schema and setup script"
```

---

### Task 2: `p2u` 순수 도메인 로직 (프롬프트 · 합의 · 반영 계획)

**Files:**
- Create: `web/src/lib/p2u/types.ts`
- Create: `web/src/lib/p2u/prompt.ts`
- Create: `web/src/lib/p2u/decide.ts`
- Create: `web/src/lib/p2u/apply.ts`
- Test: `web/src/lib/p2u/p2u.test.ts`

**Interfaces:**
- Produces:
  - `FIVE_BOOKS = ["수학독본", "이론수학대전", "증명수학", "알파테크닉 I", "알파테크닉 II"] as const`
  - `OUT_OF_CURRICULUM = "OUT_OF_CURRICULUM" as const`
  - `PROTECTED_EDGE_SOURCES = new Set(["problem-transfer", "concept-to-unit-transfer", "candidate-transfer", "unit-transfer"])`
  - `buildUnitCatalogBlock(units: TargetUnitOption[]): string`
  - `buildProblemPrompt(p: P2uProblemInput): string`
  - `outputSchema(unitIds: string[] | null, limits: boolean): Record<string, unknown>`
  - `decideConsensus(g: ModelVote | null, c: ModelVote | null, allowedIds: Set<string>, minAutoConf?: number): ConsensusResult`
  - `resolveJevVote(jev: JevVote, g: ModelVote, c: ModelVote): DecidedRow`
  - `planApply(row: ApprovedReviewRow, current: CurrentProblemEdges, validUnitIds: Set<string>): ApplyPlan`

- [ ] **Step 1: 실패 테스트 작성 (`web/src/lib/p2u/p2u.test.ts`)**

다음 케이스를 검증하는 테스트를 작성한다:
1. 두 모델 합의 + 평균 `confidence >= 0.85` + `standard` → `reviewBucket: "auto_ready"`, `judgedBy: "agree"`.
2. 두 모델 합의지만 `confidence < 0.85` 또는 `curriculumFit === "out_of_curriculum"` → `reviewBucket: "needs_review"`.
3. 두 모델 불일치 → `kind: "disagree"` 반환, `resolveJevVote` 후 `reviewBucket: "needs_review"`, `judgedBy: "jev"`.
4. `planApply`: 수동 전이 엣지(`candidate-transfer`)가 섞인 문항 → `{ skip: "conflict" }`.
5. `planApply`: `OUT_OF_CURRICULUM` 승인 → 새 단원 엣지 INSERT 없음, 기존 `L4-H*` 단원 엣지와 `suhak-dokbon-v1` 개념 엣지만 비활성화.
6. `planApply`: `proposedUnitId`에 이미 활성 단원 엣지가 있으면 `edgeAction: "merged"`, 타 단원 엣지만 비활성화.
7. `planApply`: `L4-HCM2-02` → `L4-HCM2-01` 이동 시 기존 `suhak-dokbon-v1` 개념 엣지 비활성화 목록에 포함.

- [ ] **Step 2: 테스트 실패 확인**

Run: `cd web && npm run test:p2u`
Expected: FAIL (모듈 없음)

- [ ] **Step 3: `types.ts`, `prompt.ts`, `decide.ts`, `apply.ts` 구현**

각 시그니처와 Global Constraints를 정확히 맞춰 구현한다. `decide.ts`는 `minAutoConf = 0.85`를 기본값으로 사용하고, `apply.ts`는 `overrideUnitId ?? proposedUnitId`를 최종 대상 단원으로 사용한다.

- [ ] **Step 4: 테스트 통과 확인**

Run: `cd web && npm run test:p2u`
Expected: PASS (all cases)

- [ ] **Step 5: Commit**

```bash
git add web/src/lib/p2u/types.ts web/src/lib/p2u/prompt.ts web/src/lib/p2u/decide.ts web/src/lib/p2u/apply.ts web/src/lib/p2u/p2u.test.ts
git commit -m "feat(p2u): add pure domain logic for unit routing consensus and apply planning"
```

---

### Task 3: 서버 스토어 · 러너 · 반영 실행기 · CLI (`npm run p2u`)

**Files:**
- Create: `web/src/lib/p2u/server/store.ts`
- Create: `web/src/lib/p2u/server/runner.ts`
- Create: `web/src/lib/p2u/server/applyExec.ts`
- Create: `web/src/lib/p2u/server/main.ts`
- Create: `web/scripts/p2u.ts`
- Test: `web/src/lib/p2u/server/storeAndApply.test.ts`

**Interfaces:**
- Consumes: Task 2의 모든 export, `@/lib/p2c/adapters/{gemini,claude,jev}.ts` 호출 패턴, `@/lib/server/kgCache.ts` (`invalidateKgCache`), `@/lib/server/workLog.ts` (`writeWorkLog`).
- Produces:
  - `loadTargetUnits(db: Queryable): Promise<TargetUnitOption[]>`
  - `loadFiveBookProblems(db: Queryable, filter: ProblemFilter): Promise<P2uProblemInput[]>`
  - `upsertPendingReview(db: Queryable, row: UpsertReviewInput): Promise<"inserted" | "updated" | "kept_decided">`
  - `listReviews(db: Queryable, filter: ReviewListFilter): Promise<ReviewListResponse>`
  - `decideReview(db: Queryable, input: DecideInput): Promise<void>`
  - `bulkApproveAutoReady(db: Queryable, input: { subjectPrefix?: string; actor: string }): Promise<{ approved: number }>`
  - `executeApprovedApply(db: TransactionalPool, opts: { subjectPrefix?: string; problemIds?: number[]; dryRun?: boolean; actor: string; writeLog?: ... }): Promise<ApplySummary>`

- [ ] **Step 1: 실패 테스트 작성 (`web/src/lib/p2u/server/storeAndApply.test.ts`)**

모의 DB 클라이언트로 다음을 검증한다:
1. `upsertPendingReview`: 기존 행이 `status = 'approved' | 'rejected' | 'applied'`이면 덮어쓰지 않고 `"kept_decided"` 반환 (SQL `WHERE kg.unit_routing_reviews.status = 'pending'`).
2. `executeApprovedApply`: 이동 문항에 대해 단원 엣지 비활성화 → INSERT 순서 보장, `suhak-dokbon-v1` 개념 엣지 비활성화, `status = 'applied'` 갱신, `dryRun: true` 시 ROLLBACK, `dryRun: false` 시 COMMIT + `invalidateKgCache` + `writeLog` 호출.
3. `executeApprovedApply`: `OUT_OF_CURRICULUM` 승인 건은 INSERT 없이 `L4-H*` 단원 엣지·`suhak-dokbon-v1` 개념 엣지만 비활성화.

- [ ] **Step 2: 테스트 실패 확인**

Run: `cd web && npm run test:p2u`
Expected: FAIL

- [ ] **Step 3: `store.ts`, `runner.ts`, `applyExec.ts`, `main.ts`, `web/scripts/p2u.ts` 구현**

- `runner.ts`는 `--dry-run`(API 호출 0, 대상 건수·단원 카탈로그 크기 출력), `--unit=L4-HCM2-01,L4-HCM2-02`(파일럿 필터), `--book=...`, `--limit=N`, `--concurrency=4` 옵션을 지원한다.
- `main.ts`는 `run`, `apply`, `status` 서브커맨드를 제공한다.

- [ ] **Step 4: 테스트 및 타입 검사 확인**

Run: `cd web && npm run test:p2u && npx tsc --noEmit`
Expected: PASS, 0 TS errors

- [ ] **Step 5: Commit**

```bash
git add web/src/lib/p2u/server/ web/scripts/p2u.ts
git commit -m "feat(p2u): add server store, LLM runner, transactional apply, and CLI"
```

---

### Task 4: 검수·승인·반영 API 라우트

**Files:**
- Create: `web/src/app/api/p2u/reviews/route.ts`
- Create: `web/src/app/api/p2u/reviews/decide/route.ts`
- Create: `web/src/app/api/p2u/apply/route.ts`
- Test: `web/src/app/api/p2u/routes.test.ts`

**Interfaces:**
- Consumes: Task 3의 `listReviews`, `decideReview`, `bulkApproveAutoReady`, `executeApprovedApply`, `requireSession`.
- Produces:
  - `GET /api/p2u/reviews?subject=HCM2&bucket=needs_review&status=pending&limit=50&offset=0`
  - `POST /api/p2u/reviews/decide` (`{ mode: "single", problemId, status: "approved" | "rejected" | "pending", overrideUnitId? }` 또는 `{ mode: "bulk_auto_ready", subjectPrefix? }`)
  - `POST /api/p2u/apply` (`{ subjectPrefix?, dryRun? }`)

- [ ] **Step 1: 실패 테스트 작성 (`web/src/app/api/p2u/routes.test.ts`)**

세션 미인증 시 3개 라우트 모두 401, `decide`에 잘못된 `status` 또는 빈 `problemId` 전달 시 400 반환을 검증한다.

- [ ] **Step 2: 테스트 실패 확인**

Run: `cd web && npm run test:p2u`
Expected: FAIL

- [ ] **Step 3: 3개 라우트 구현 (`zod` 검증 + `requireSession` + `invalidateKgCache` 연동)**

- [ ] **Step 4: 테스트 및 타입 검사 확인**

Run: `cd web && npm run test:p2u && npx tsc --noEmit`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add web/src/app/api/p2u/
git commit -m "feat(p2u): add review, decide, and apply API routes"
```

---

### Task 5: `/utilities` `'교재 단원 재할당'` UI 패널 및 문서 갱신

**Files:**
- Create: `web/src/components/UnitRoutingPanel.tsx`
- Modify: `web/src/app/utilities/page.tsx`
- Modify: `docs/COMPONENTS.md`
- Test: `web/src/test/unitRoutingPanel.test.mjs`

**Interfaces:**
- Consumes: Task 4의 `/api/p2u/reviews`, `/api/p2u/reviews/decide`, `/api/p2u/apply`, `/api/math-ontology/tree`.
- Produces: `UnitRoutingPanel` 컴포넌트 (`/utilities`의 `ConceptCrossPanel` 아래에 배치).

- [ ] **Step 1: 실패 테스트 작성 (`web/src/test/unitRoutingPanel.test.mjs`)**

JSDOM으로 `UnitRoutingPanel`을 렌더링해 다음을 검증한다:
1. 과목 필터(`전체`, `공통수학1`, `공통수학2`, `대수`, `미적분Ⅰ`, `확률과 통계`, `과정 외`) 및 버킷 탭(`검수 필요`, `자동 승인 후보`, `승인됨`) 렌더링.
2. `자동 승인 후보 일괄 승인` 클릭 → `POST /api/p2u/reviews/decide` (`mode: "bulk_auto_ready"`) 호출 후 목록 갱신.
3. 개별 카드에서 `승인` / `거절` / 단원 변경 후 `승인` 클릭 → `POST /api/p2u/reviews/decide` 호출.
4. `승인분 DB 반영` 클릭 → `POST /api/p2u/apply` 호출 및 결과 요약(`이동/병합/과정외/충돌`) 표시.

- [ ] **Step 2: 테스트 실패 확인**

Run: `cd web && npm run test:p2u`
Expected: FAIL

- [ ] **Step 3: `UnitRoutingPanel.tsx` 구현, `utilities/page.tsx` 연결, `docs/COMPONENTS.md` 갱신**

- [ ] **Step 4: 전체 `p2u` 테스트 + `tsc --noEmit` 통과 확인**

Run: `cd web && npm run test:p2u && npx tsc --noEmit`
Expected: PASS, 0 TS errors

- [ ] **Step 5: Commit**

```bash
git add web/src/components/UnitRoutingPanel.tsx web/src/app/utilities/page.tsx docs/COMPONENTS.md web/src/test/unitRoutingPanel.test.mjs
git commit -m "feat(p2u): add UnitRoutingPanel to /utilities for review and apply"
```
