# c2w 템플릿별 beat 구성 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 원고 템플릿(default·순서·열거)에 따라 개요·스크립트의 beat 목록, 지시문, 검증을 다르게 한다.

**Architecture:** 새 순수 모듈 `beats.ts` 가 원고에서 `BeatSpec` 을 만든다. 프롬프트·검증·실행기·모킹은 spec 을 인자로 받고, 생략하면 default 로 동작해 기존 호출부·테스트가 그대로 통과한다.

**Tech Stack:** TypeScript, `node --experimental-strip-types --test` (`npm run test:c2w`, `web/` 에서).

**Spec:** `docs/superpowers/specs/2026-12-14-c2w-template-beats-design.md`

## Global Constraints
- default 의 beat 목록·프롬프트 문구·프롬프트 버전(`c2w-outline-v1` 등)은 바꾸지 않는다.
- steps·list 의 프롬프트 버전은 `+steps` / `+list` 를 붙인다(원고가 있으면 `+ms` 뒤에).
- 템플릿 판별: 첫 비어 있지 않은 줄이 `[템플릿] 순서` → steps, `[템플릿] 열거` → list, 그 밖은 default.
- 파일 추가 시 `docs/COMPONENTS.md` 도 갱신(CLAUDE.md 규칙).

## Review Focus
- 원고 맨 앞에 빈 줄·공백이 있어도 템플릿을 알아본다 → Task 1 테스트.
- 순서 원고의 `[진행]` 의 "서연: 1단계 '…'" 같은 줄은 단계 수에 세지 않는다 → Task 1 테스트.
- 단계 수를 셀 수 없는 원고(0개)는 개수 검사를 건너뛴다 → Task 1·2 테스트.
- 사람이 고친 스크립트(`editScript`)도 원고 템플릿으로 검사한다 → Task 3 테스트.
- dev 모킹 모드에서 순서 원고 '작성'이 schema 오류 없이 끝난다 → Task 3 테스트.

---

### Task 1: `beats.ts` — 템플릿 판별과 beat 명세

**Files:** Create `web/src/lib/c2w/beats.ts`, Test `web/src/lib/c2w/beats.test.ts`; Modify `web/src/lib/c2w/types.ts`, `docs/COMPONENTS.md`

**Interfaces — Produces:**
- `types.ts`: `BEATS`(default 6개, 유지), `STEP_BEATS = ["overview","step","recap"]`, `LIST_BEATS = ["overview","item","recap"]`, `ALL_BEATS`(합집합, 중복 없음), `BeatKind = (typeof ALL_BEATS)[number]`; `Beat` 에 `index?: number; title?: string`, `Panel` 에 `index?: number`.
- `beats.ts`: `type Template = "default" | "steps" | "list"`; `interface BeatSpec { template: Template; beats: readonly BeatKind[]; count: number }`;
  `detectTemplate(manuscript?: string | null): Template`, `countUnits(manuscript: string, t: Template): number`, `beatSpec(manuscript?: string | null): BeatSpec`, `DEFAULT_SPEC: BeatSpec`, `BEAT_GUIDE: Record<BeatKind, string>`.

- [ ] Step 1: 테스트 — `detectTemplate("\n  [템플릿] 순서\n…") === "steps"`, `"[템플릿] 열거"` → list, `undefined`/`"원고X"` → default; `buildManuscript("steps", 3개)` 로 만든 원고의 `countUnits` = 3(진행 줄은 안 셈), `buildManuscript("list", 2개)` = 2; 사용자 예시(`1단계: …`~`4단계: …`) = 4; 단계 줄 없는 순서 원고 = 0; `beatSpec(순서원고).beats` = `["overview","step","recap"]`, default 는 `BEATS`.
- [ ] Step 2: `npm run test:c2w` → beats.test 실패 확인.
- [ ] Step 3: 구현. steps 개수 = `^\s*(\d+)\s*단계\s*[:：.]` 줄의 서로 다른 번호 수, list 개수 = `[칠판 내용]` 다음부터 빈 줄 또는 다음 `[` 머리줄 전까지 `^\s*[-•]\s+` 줄 수. COMPONENTS.md 에 `beats.ts` 항목 추가.
- [ ] Step 4: 테스트 통과 확인. Step 5: 커밋.

### Task 2: 검증·프롬프트가 spec 을 따른다

**Files:** Modify `validate.ts`, `prompt.ts`, `types.ts`(TextRequest 에 `beatSpec?: BeatSpec`); Test `beats.test.ts`(추가)

**Interfaces — Consumes:** Task 1. **Produces:**
- `beatOrderError(kinds: string[], spec?: BeatSpec, indices?: (number | undefined)[]): string | null`
- `validateOutline(j: unknown, spec?: BeatSpec)`, `codeCheck(sb: Storyboard, spec?: BeatSpec)` — spec 생략 = `DEFAULT_SPEC`.
- `outlineRequest(b, manuscript?)`, `scriptRequest(b, o, manuscript?)`, `reviseRequest(...)` 시그니처 유지; 내부에서 `beatSpec(manuscript)` 로 지시문·스키마·버전을 만들고 `beatSpec` 을 요청에 실어 보낸다. `outlineSchema(spec)`, `storyboardSchema(spec)` export(기존 `OUTLINE_SCHEMA`/`STORYBOARD_SCHEMA` 는 default 값으로 유지).

규칙(steps/list): 첫 beat overview·끝 beat recap(여러 번 이어져도 됨), 그 사이는 step(item) 만, index 필수 정수. steps 는 index 감소 금지, 1..N 모두 등장; list 는 1..N 모두 등장. `spec.count > 0` 이면 N = count. 오류 문자열: `beat_order:<kind>`, `beat_missing:<kind>`, `beat_index:<설명>`, `beat_count:<N>/<count>`. 퀴즈 문제/답 검사는 default 만.

- [ ] Step 1: 테스트 — 순서 spec(count 3)으로 유효 개요 통과; recap 누락 → `beat_missing:recap`; step index 1,3,2 → `beat_index`; step 2개 → `beat_count:2/3`; count 0 이면 step 2개 통과; list 의 item index 2,1 통과; default spec 에서 기존 동작 그대로(c2w.test 통과). `outlineRequest(b, 순서원고).promptVersion === "c2w-outline-v1+ms+steps"`, 스키마 kind enum = `["overview","step","recap"]`, system 에 `hook` 없음; 원고 없는 요청 버전은 `c2w-outline-v1`.
- [ ] Step 2: 실패 확인. Step 3: 구현(BEAT_GUIDE 를 "- kind: 설명" 줄로 지시문에 넣고, steps/list 는 "beat 는 overview → step(index 1..N) → recap" 형태 지시와 단계 수를 적는다). Step 4: `npm run test:c2w` 전부 통과. Step 5: 커밋.

### Task 3: 실행기·모킹·화면

**Files:** Modify `runner.ts`, `adapters/mock.ts`, `testkit.ts`, `components/c2w/Concept2WebtoonClient.tsx`; Test `c2w.test.ts`(추가)

**Interfaces — Consumes:** Task 1·2. `mockOutline(title, spec = DEFAULT_SPEC)`, `mockStoryboard(title, conceptId = 0, spec = DEFAULT_SPEC)` — steps/list 는 overview 2컷, 단위마다 2컷(count 0 이면 3단위), recap 2컷, 12컷 미만이면 단위당 컷을 늘린다.

- [ ] Step 1: 테스트 — `runScriptStage(ctxOf(store), rawConcept(), { manuscript: 순서원고(3단계) })` → `script_review`, 저장된 outline beat kinds 가 overview, step×3, recap; 그 스크립트를 `editScript` 로 step 패널 하나를 빼면 issues 에 beat 오류; 열거 원고도 `script_review`.
- [ ] Step 2: 실패 확인. Step 3: 구현 — runner 는 `const spec = beatSpec(manuscript)` 로 `(j) => validateOutline(j, spec)`, `codeCheck(sb, spec)` 사용, editScript 는 `beatSpec(prev.manuscript)`; mock·fakeText 는 `r.beatSpec` 사용; 화면은 beat 옆에 `b.index`/`p.index` 표시.
- [ ] Step 4: `npm run test:c2w`, `npx tsc --noEmit -p .` 통과. Step 5: 커밋.

### Task 4: 스펙 문서

- [ ] `docs/specs/concept2webtoon.md` §1 목표 2·§5·§6 에 템플릿별 beat 와 판별 규칙을 적고 커밋.
