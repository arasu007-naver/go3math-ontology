# ChapterDecisionDialog Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** legacy2ontology 에서 체크한 개념들을 한 번에 2022 단원 하나에 연결한다.

**Architecture:** 순수 함수(단원 트리, 연결 계획)는 `web/src/lib/l2o/`에 두고 node:test 로 검증한다. 서버 `bindConcepts`가 묶음 일부 체크 시 새 묶음으로 떼어 낸 뒤 기존 `overrideUnit`으로 KG 에 쓴다. 클라이언트는 선택 막대 버튼 → ChapterDecisionDialog → `POST /api/l2o/bind`.

**Tech Stack:** Next.js 16 (App Router), TypeScript, pg, zod, Tailwind, node:test (`npm run test:l2o`).

**Spec:** `docs/specs/chapter-decision-dialog.md`

## Global Constraints
- 원본 MariaDB 는 읽기만. DB 스키마 변경 없음.
- 과목 순서: 중1, 중2, 중3, 공통 수학1, 공통 수학2, 대수, 미적분Ⅰ, 확률과 통계, 미적분Ⅱ, 기하. `L3-STUDY-*` 는 이 대화상자에서 제외.
- `legacyIds` 1~500개, `reason` 500자 이하.
- 파일 추가 시 `docs/COMPONENTS.md` 갱신(CLAUDE.md).
- 웹 앱은 `web/CLAUDE.md` 지침을 따른다.

## Review Focus
- 같은 묶음 멤버를 모두 체크 → 떼어 내지 않고 그 묶음 그대로 연결 (`planBind` 테스트).
- 묶음 대표만 체크 → 대표가 새 묶음으로 가고, 남은 묶음이 KG 에 기록돼 있었으면 이전 단원으로 다시 기록되어 노드를 잃지 않음.
- 체크 목록에 중복 id → 한 번만 처리 (`planBind` 테스트).
- 그룹 없는 개념(제외) 포함 → 400, 아무것도 바뀌지 않음.
- 한 묶음 처리 실패 → 나머지는 계속, 결과에 실패 이유.

---

### Task 1: 공용 단원 트리 `unitTree`

**Files:**
- Create: `web/src/lib/l2o/unitTree.ts`, `web/src/lib/l2o/unitTree.test.ts`
- Modify: `web/src/components/l2o/UnitDecisionDialog.tsx` (로컬 `SUBJECT_ORDER`·`buildUnitTree`·관련 타입을 import 로 교체, 동작 동일)

**Interfaces — Produces:**
- `SUBJECT_ORDER: string[]`, `type UnitLite = {unitId; path}`, `type TreeUnit`, `type SubjectNode`, `type SchoolNode`, `buildUnitTree(all: UnitLite[], query: string): SchoolNode[]` (기존 코드 이동)
- `curriculumSubjects(all: UnitLite[]): { key: string; name: string; areas: { name: string | null; units: TreeUnit[] }[] }[]` — STUDY 제외, `SUBJECT_ORDER` 순서, 중학교는 `areaName` 별로 묶고 고등은 `areas` 1개(name null).

- [ ] 테스트: `curriculumSubjects` 가 STUDY 단원을 빼고, 과목이 `SUBJECT_ORDER` 순서이며, `중1 > 수와 연산 > 소인수분해` 가 중1 과목의 `수와 연산` 영역에 들어간다.
- [ ] 실패 확인 → 구현 → `npm run test:l2o` 통과 → 커밋.

### Task 2: 연결 계획 `planBind` + 서버 `bindConcepts` + API

**Files:**
- Create: `web/src/lib/l2o/bind.ts`, `web/src/lib/l2o/bind.test.ts`, `web/src/lib/server/l2oBind.ts`, `web/src/app/api/l2o/bind/route.ts`, `web/src/app/api/l2o/units/route.ts`
- Modify: `web/src/lib/server/l2oDedupe.ts` (`splitMembers` 추가)

**Interfaces — Produces:**
- `planBind(legacyIds: number[], groups: Map<number, number[]>): { groupId: number; legacyIds: number[]; whole: boolean }[]` — `groups`는 그룹 id → 전체 멤버. 입력 순서대로 그룹이 처음 나오는 순서, 중복 id 제거.
- `splitMembers(legacyIds: number[], actor: string): Promise<{ groupId: number; fromGroupId: number }>` — 같은 그룹의 일부 멤버를 새 그룹(manual, confirmed, 대표 `pickRepresentative`)으로 옮김. 한 트랜잭션, `split`/`create` 이력, 옛 그룹 `repickRep`.
- `bindConcepts(legacyIds: number[], unitId: string, reason: string | null, actor: string): Promise<{ unitId: string; results: BindResult[] }>`, `BindResult = { legacyIds: number[]; groupId: number | null; ok: boolean; splitFrom?: number; kg?: KgWriteResult; error?: string }`. 
  - 단원 검증·그룹 없는 개념 → `OverrideError`(400).
  - 일부 체크: 옛 그룹의 `migration_result`(status, final_unit_id)를 먼저 읽고 → `splitMembers` → 옛 그룹이 `migrated` 였으면 `writeGroupToKg({groupId: 옛, unitId: 옛 final, judgedBy: \`rebind-split:${actor}\`, confidence: null, rationale: null, jobId: null})` → 새 그룹 `overrideUnit`.
- `POST /api/l2o/bind` zod `{legacyIds: int positive[] 1..500, unitId: string 1..64, reason?: string ≤500}`; `GET /api/l2o/units` → `{ units: {unitId, path}[] }`.

- [ ] 테스트 `planBind`: `[1,2]` + `{10:[1,2]}` → `[{groupId:10, legacyIds:[1,2], whole:true}]`; `[3,3,5]` + `{20:[3,4], 30:[5]}` → `[{20,[3],false},{30,[5],true}]`.
- [ ] 실패 확인 → 구현 → 통과 → `npx tsc --noEmit` → 커밋.

### Task 3: ChapterDecisionDialog + 선택 막대 버튼 + COMPONENTS.md

**Files:**
- Create: `web/src/components/l2o/ChapterDecisionDialog.tsx`
- Modify: `web/src/components/l2o/Legacy2OntologyClient.tsx`, `docs/COMPONENTS.md`

**Interfaces — Consumes:** Task 1 `curriculumSubjects`, Task 2 API.
- Props: `{ legacyIds: number[]; rows: RowVM[]; onClose(): void; onDone(msg: string, okIds: number[], allOk: boolean): void }`.
- 요약 줄 문구: `개념 ${n}개 · 묶음에서 떼어 냄 ${m}개 · 단원이 바뀜 ${k}개`. 성공 알림: `${n}개 개념을 ${path}에 연결했습니다`.
- 선택 막대: '단원에 연결' 버튼, 비활성 = `!!busy || jobRunning || 체크 중 그룹 없는 행 있음`(title `제외된 개념은 연결할 수 없습니다`).

- [ ] 구현 → `npx tsc --noEmit`, `npm run lint` → 브라우저에서 단독 2개 + 묶음 일부 연결 확인 → 커밋.
