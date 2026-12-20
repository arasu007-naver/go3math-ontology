# 교과서 문답 → KG 개념 반영 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 교과서 문답 585개를 기존 개념에 덮어쓰거나 새 개념으로 추가하는, 되돌릴 수 있는 반영 도구를 만든다.

**Architecture:** 순수 함수(`textbookQa.ts`)가 Markdown을 문답으로 나누고 본문 HTML을 만든다. 추출 결과와 분류표는 `web/db/`의 JSON으로 두고, 반영 스크립트가 한 트랜잭션에서 검증·백업·저장한다. 덮어쓴 개념은 `written_by`로 표시해 원본 동기화에서 제외한다.

**Tech Stack:** Node `--experimental-strip-types`, `node:test`, `pg`, `react-markdown`·`remark-math`·`remark-gfm`·`react-dom/server`(기존 의존성)

**Spec:** `docs/superpowers/specs/2026-12-20-textbook-qa-concepts-design.md`

## Global Constraints
- 과목별 문답 수: 공통수학1 130, 공통수학2 133, 대수 115, 확률과통계 95, 미적분1 112 (합계 585). 다르면 중단한다.
- 문답은 정확히 한 개념에 속한다. 덮어쓰는 개념의 id·단원은 바꾸지 않는다.
- 새 개념 `source_id`는 `-200001`부터 내려간다. `written_by`는 `seed:textbook-qa`.
- 기본은 시험 실행(ROLLBACK). 사용자가 분류표를 확인하기 전에는 `--write`를 쓰지 않는다.
- 원본 MariaDB는 건드리지 않는다. 커밋은 사용자가 요청할 때만 한다.

## Review Focus
1. 닫는 `**` 뒤에 한글이 붙은 굵은 글씨 → 본문에 `**`가 남지 않는다.
2. 수식 안의 `<`, `&`, `'`, `_`, `|` → 태그로 해석되거나 사라지지 않는다.
3. 그림 없는 본문은 화면에서 태그를 걷어내고 보여 준다 → 목록 번호와 표 칸 구분이 남는다.
4. 두 번 실행 → 개념이 중복되지 않고 최초 백업이 유지된다.
5. 분류 뒤 DB에서 개념 단원이 바뀌었거나 개념이 없어짐 → 저장하지 않고 중단한다.

### Task 1: 추출과 본문 생성
**Files:** Create `web/src/lib/textbookQa.ts`, Test `web/src/lib/textbookQa.test.ts`
**Produces:** `type QaItem = { book: string; seq: number; section: string; question: string; answer: string; offTextbook: boolean }`, `parseTextbookQa(md: string, book: string): QaItem[]`, `qaHtml(items: Pick<QaItem, "question" | "answer">[]): string`, `EXPECTED: Record<string, number>`
- [ ] 세 질문 형식, 절 구분, 미적분1의 `* **A.**` 제거, `[교과서 미수록 / 참고]` 감지 테스트 작성 → 실패 확인 → 구현 → 통과
- [ ] 굵은 글씨, 수식 특수문자, 목록 번호, 표, 그림 테스트 작성 → 실패 확인 → 구현 → 통과

### Task 2: 추출 파일과 분류표
**Files:** Create `web/db/textbook-qa.json`(QaItem 배열), `web/db/concepts-textbook.json`(`{ judgedBy, concepts: [{ key, conceptId, sourceId, unit, conceptType, title, note, qa: ["과목:순번"] }] }`)
- [ ] 585개 추출, 분류 초안 작성. `conceptId`와 `sourceId` 중 하나만 값이 있다.

### Task 3: 반영 스크립트
**Files:** Create `web/scripts/db-import-textbook-qa.ts`; Modify `web/db/schema.sql`, `web/package.json`(`db:import-textbook-qa`, `test:textbook-qa`)
**Produces:** `kg.concept_qa`, `kg.math_concepts_backup`
- [ ] `checkPlan(qa, concepts): string[]`을 `textbookQa.ts`에 테스트 먼저 추가: 누락, 중복, 모르는 문답, 겹친 conceptId·sourceId를 잡는다.
- [ ] 반영: 단원 일치 확인 → DDL → 백업(`ON CONFLICT DO NOTHING`) → 개념 → 단원 엣지(새 개념만) → `concept_qa` → 기존 연결 수 전후 비교 → 작업 이력 → COMMIT/ROLLBACK
- [ ] `--restore`: 백업 값 복원, 새 개념과 `concept_qa` 삭제. 새 개념에 기출·색인·웹툰 연결이 생겼으면 중단한다.

### Task 4: 되돌림 방지
**Files:** Modify `web/src/lib/c2w/server/legacySync.ts`, `web/src/lib/server/l2oKg.ts`; Test `web/src/lib/c2w/server/legacySync.test.ts`
- [ ] 테스트: `written_by: "seed:textbook-qa"`이면 원본이 달라도 `{ updated: false }`이고 쿼리는 1회 → 실패 확인 → 구현 → 통과
- [ ] `writeGroupToKg`: 같은 표시가 있으면 `source_id`, `merged_source_ids`, `merge_notes`만 갱신한다.

### Task 5: 그래프 표시
**Files:** Modify `web/src/lib/server/kgGraphQueries.ts`(`source_id > 0` 5곳), `web/src/components/graph/GraphInspector.tsx`
- [ ] 조건을 `(source_id > 0 OR source_id <= -200001)`로 바꾼다.
- [ ] 음수 번호 개념은 "원본 #" 대신 "교과서"로 표시하고 Legacy→KG 링크를 숨긴다.

### Task 6: 확인
- [ ] `npm run test:textbook-qa`, `npm run test:c2w`, `npx tsc --noEmit`, 변경 파일 eslint
- [ ] 시험 실행으로 585개 전부 반영, 기존 연결 수 불변, 재실행 멱등, 복원 확인(모두 ROLLBACK)
- [ ] 검토표 `docs/textbook-qa-review.csv` 생성, `docs/COMPONENTS.md` 갱신
