# c2w 판서 패널·순서 시나리오 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans. Steps use checkbox (`- [ ]`) syntax.

**Goal:** 판서(칠판) 패널(글·이미지, 세 템플릿 공용)과 '순서' 시나리오(situation → overview → step → recap)를 만든다.
**Architecture:** 원고 해석은 `beats.ts`(순수), 판서 패널 검사는 `validate.ts`, 칠판 그리기는 `raster.ts`(`board()`), 이미지 받기는 새 `boardImage.ts`, 렌더 분기는 `runner.ts`.
**Tech Stack:** TypeScript, sharp, MathJax SVG, `npm run test:c2w`(web/).
**Spec:** `docs/superpowers/specs/2026-12-15-c2w-board-panels-design.md`

## Global Constraints
- 판서 패널은 이미지 모델을 부르지 않는다. 프롬프트 버전 outline·script·revise → `-v2`, verify 그대로.
- 이미지 받기: http(s)·data: 만, 10초, 10MB, image/*, 리다이렉트 3회, 사설·루프백·링크로컬 거절.
- 칠판: 폭 1600, 분필색 #f4f1e8, 글꼴 64→32px(4px 단계), 여백 8%.
- 새 파일은 `docs/COMPONENTS.md` 에 등록.

## Review Focus
- HTML 원고(`<p>[템플릿] 순서</p>`)도 템플릿·단계를 알아본다 → Task 1.
- 같은 이미지 src 가 두 번 나오면 판서 패널 1개 → Task 1·2.
- 이미지 받기 실패 자산은 다음 렌더에 재시도 → Task 3.
- 내부망 주소(127.0.0.1, 10.x, 169.254.169.254) 거절 → Task 3.
- 칠판 글 넘침은 boardFlagged·human_review → Task 3.

---

### Task 1: 원고 해석·순서 beat·원고 템플릿
**Files:** `beats.ts`, `types.ts`, `validate.ts`(단위 beat 이름), `manuscript.ts`, `lib/server/c2wService.ts`(manuscriptTitle), 테스트 `beats.test.ts`, `manuscript.test.ts`
**Produces:** `plainLines(ms): string[]`, `extractImages(ms): { src: string; alt: string }[]`, `bigTitle(ms): string | null`, `modelManuscript(ms): string`(이미지 태그 → `[이미지 k: alt]`), `STEP_BEATS = ["situation","overview","step","recap"]`, `BeatSpec.images: { src; alt }[]`, `unitBeat(spec): "step" | "item" | null`.
- [ ] 테스트: HTML 원고 판별·단계 세기, 이미지 추출(img·md, 중복 src 1회, 순서), modelManuscript 치환, bigTitle, 순서 beat 4개, buildManuscript("steps") 흐름(대제목 줄·판서 줄·"구체적으로"), manuscriptTitle 이 대제목 우선.
- [ ] 실패 확인 → 구현 → `npm run test:c2w` 통과 → 커밋.

### Task 2: 판서 패널 타입·지시문·검증·모킹
**Files:** `types.ts`(Panel.board), `prompt.ts`, `validate.ts`, `adapters/mock.ts`, 테스트 `board.test.ts`
**Produces:** `Panel.board?: { kind: "text" | "image"; lines?: string[]; image?: number; caption?: string }`, `codeCheck(sb, spec)` 판서 검사, 프롬프트 v2.
- [ ] 테스트: 이미지마다 image 판서 1개(누락·중복 error), 범위 밖 번호 error, text 판서 lines 비면 error, 판서 패널 말풍선 error, 판서 imagePrompt 글자 검사 생략, 순서 overview 판서에 1..N단계 모두, 열거 overview 판서 존재, 프롬프트 버전 v2·이미지 목록·주소 미포함, 모킹이 순서·열거·이미지 원고로 검사 통과.
- [ ] 실패 확인 → 구현 → 통과 → 커밋.

### Task 3: 칠판 렌더·이미지 받기·화면
**Files:** 새 `boardImage.ts`(+test), `raster.ts`(`board()`), `runner.ts`, `lib/server/c2wImageService.ts`, `Concept2WebtoonClient.tsx`
**Produces:** `fetchBoardImage(src, opts?)`, `isBlockedAddress(ip)`, `Rasterizer.board(spec: BoardDraw): Promise<{ png; overflow: boolean }>`, `RunCtx.fetchImage?`, `RenderOutcome.boardFlagged`.
- [ ] 테스트: isBlockedAddress 표, data: 디코드, 비 image content-type 거절, sharp board() 크기=1600×aspect·overflow 플래그, runRender 가 판서 패널은 이미지 모델 0회·자산 저장, 이미지 실패 시 boardFlagged·rendered·다음 렌더 재시도.
- [ ] 실패 확인 → 구현 → 통과·tsc·eslint → 커밋.

### Task 4: 스펙 문서 §5.1·§6·§9 갱신, 커밋.
