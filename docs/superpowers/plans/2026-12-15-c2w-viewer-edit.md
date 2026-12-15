# c2w 뷰어 편집 모드 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 게시된 웹툰 뷰어에서 웹툰 제목·판서/노트 패널 추가·패널(말풍선) 편집을 초안에 모아 새 게시 버전으로 낸다.

**Architecture:** 순수 초안 모델(`editDraft.ts`)과 서버 그림 처리(`editRaster.ts`), 초안 → 새 버전 게시(`editPublish.ts`)를 c2w 라이브러리에 두고, DB·S3 를 묶는 서비스(`c2wEditService.ts`)와 API 라우트가 그 위에 선다.
화면은 뷰어 페이지의 편집 모드 클라이언트 컴포넌트와, tutor-web 에서 옮겨 온 fabric 캔버스·수식 입력으로 만든 모달 3종이다.

**Tech Stack:** Next.js 16(웹 `web/`, 코드 쓰기 전 `node_modules/next/dist/docs/` 확인), TypeScript, sharp, pg, fabric@5.3.1(npm, 브라우저 동적 import), better-react-mathjax, html-to-image, next/font(나눔손글씨 펜).

**Spec:** `docs/superpowers/specs/2026-12-15-c2w-viewer-edit-design.md` (상위 스펙 `docs/specs/concept2webtoon.md`)

## Global Constraints
- 편집 내용은 게시 전에 학생(뷰어 기본 주소·앱 API)에게 보이면 안 된다. 게시 행·매니페스트는 게시 때만 바뀐다.
- 이전 게시 버전의 행·파일을 지우거나 덮지 않는다. 편집 파일 경로: `webtoon/{env}/concepts/{id}/edits/…`.
- 편집기 그림을 외부 서비스로 보내지 않는다(업로드는 우리 API → S3 만).
- 웹툰 폭 = 기준 매니페스트 `width`(지금 800). 업로드 PNG: 폭 = 웹툰 폭, 높이 200~2,000px, 5MB 이하, PNG 시그니처.
- 새 패널 높이 선택: 4:3(600) / 1:1(800) / 3:4(1067), 기본 4:3.
- 판서: 바탕 `BOARD.face #1f3a2c`·나무 테두리, 글 `BOARD.chalk #f4f1e8`. 노트: 흰 종이·파란 가로줄·빨간 여백선, 손글씨 폰트, 글 `#333333`.
- 모킹 모드(`C2W_MOCK_MODELS=1`)에서는 편집 게시를 거절한다(그림이 서버 메모리에만 있어 게시 행이 깨진다) — `publishNow` 와 같은 규칙.
- 매니페스트의 판서·노트·편집 패널은 `rawKey: null`. 편집 게시 매니페스트는 `c2w.asset` 행을 남기지 않는다.
- 초안 저장소는 개념당 하나, 게시 때 `base_version` 이 활성 버전과 다르면 409.
- c2w 테스트: `cd web && npm run test:c2w`; 타입 `npx tsc --noEmit -p .`; lint `npx eslint <파일>`.
- 컴포넌트·유틸·라우트 파일을 추가하면 같은 변경에서 `docs/COMPONENTS.md` 에 `- **이름**: \`경로\`` 로 적는다.

## Review Focus
1. 초안 기준 버전이 낡음(그사이 작업 화면 게시·되돌리기) → 게시 409, 초안 그대로.
2. 잘못된 업로드(PNG 아님·폭 다름·높이 범위 밖·5MB 초과) → 400, 아무것도 저장 안 함.
3. 패널을 모두 지운 초안 → 게시 거절(최소 1패널).
4. 잘라내기로 말풍선이 잘린 영역 밖으로 나감 → 텍스트 레이어에서 빠지거나 잘린 범위로 옮겨지고, 다시 편집 때 덧그림·말풍선·잘라내기가 그대로 돌아옴.
5. 여러 화 웹툰에서 맨 앞·화 경계 뒤에 패널 추가 → 새 패널이 앞 패널의 화(맨 앞이면 첫 화)에 들어가고 세그먼트가 패널 경계에서 잘림.

각 항목의 테스트는 아래 해당 태스크에 들어 있다.

---

### Task 1: 웹툰 제목(게시 행 `title`) — 저장·이어받기·뷰어 표시

**Files:**
- Modify: `web/src/lib/c2w/runner.ts` (PublishRow, runPublish, rollbackPublish)
- Modify: `web/src/lib/c2w/memoryStore.ts`, `web/src/lib/c2w/server/store.ts` (publish·toWebtoon·listWebtoons 에 title)
- Modify: `web/src/lib/c2w/server/ensureColumns.ts` (DDL: `alter table kg.concept_webtoons add column if not exists title text`) — kg 테이블이므로 웹 서비스가 게시·뷰어 조회 전에 `ensureC2wColumns` 를 부르는지 확인하고, 안 부르면 부르게 한다
- Modify: `web/src/lib/server/c2wViewerService.ts`, `web/src/app/concept2webtoon/view/[conceptId]/page.tsx` (제목 = `title ?? 개념 제목`)
- Modify: `db/c2w-schema.sql`(있으면), `docs/specs/concept2webtoon.md` §14.2
- Test: `web/src/lib/c2w/rollback.test.ts`

**Interfaces:**
- Produces: `PublishRow.title: string | null`; `WebtoonRow.title`; `WebtoonView.title`(표시 제목), `WebtoonView.webtoonTitle: string | null`(저장된 값).

- [ ] **Step 1: 실패 테스트** — `rollback.test.ts` 에 추가:
  - `inheritTitle(store, 7)`: 활성 행 title "웹툰 제목A" → "웹툰 제목A", 게시 행 없음 → null. (runPublish 는 새 행 title 을 이 함수로 정한다.)
  - 되돌리기: v1 title "A", v2 title "B" → `rollbackPublish(store, 7, 1, …)` 결과 title "A".
- [ ] **Step 2:** `npm run test:c2w` → 새 테스트 FAIL(`inheritTitle` 없음).
- [ ] **Step 3:** 구현. `inheritTitle` = 활성 행 title(없으면 null). `runPublish` 는 `title: await inheritTitle(...)`, `rollbackPublish` 는 대상 행 title 복사. pg store INSERT 에 title 열.
- [ ] **Step 4:** 테스트·tsc 통과. 뷰어 제목이 `title ?? 개념 제목` 인지 브라우저로 #491 확인(제목 없음 → 개념 제목 그대로).
- [ ] **Step 5: Commit** `c2w: 웹툰 제목(게시 행 title) — 게시·되돌리기에서 이어받기`

### Task 2: 순수 초안 모델 `editDraft.ts`

**Files:**
- Create: `web/src/lib/c2w/editDraft.ts`
- Test: `web/src/lib/c2w/editDraft.test.ts`

**Interfaces:**
- Produces:
  ```ts
  export type DraftSource = "published" | "board" | "note" | "edited";
  export type EditBubble = { speaker: string | null; kind: BubbleKind; text: string; rect: Rect };
  export type DraftPanel = {
    id: string; source: DraftSource; episodeNo: number;
    key: string; rawKey: string | null; width: number; height: number; altText: string;
    textLayer: PanelLayer | null;           // published·edited: 말풍선·수식 층(좌표는 이 패널 그림 기준), board·note: null
    overlay?: unknown; crop?: { top: number; bottom: number }; // edited: 덧그림 fabric JSON, 잘라낸 위·아래 px
    canvas?: unknown;                        // board·note: 캔버스 전체 fabric JSON
  };
  export type Draft = { conceptId: number; baseVersion: number; title: string | null; width: number; panels: DraftPanel[] };
  export function draftFromManifest(m: Manifest, baseVersion: number, title: string | null): Draft; // composedKey 없는 패널은 제외
  export function insertPanel(d: Draft, afterId: string | null, p: Omit<DraftPanel, "episodeNo">): Draft; // afterId null = 맨 앞(첫 화)
  export function replacePanel(d: Draft, id: string, p: Partial<DraftPanel>): Draft;
  export function deletePanel(d: Draft, id: string): Draft;
  export function newPanelId(d: Draft, prefix: "b" | "n"): string; // 기존 id 와 겹치지 않게 e{화}b01 …
  export function cropLayer(layer: PanelLayer, crop: { top: number; bottom: number }, height: number): PanelLayer; // 말풍선·수식 y 이동, 완전히 밖이면 제거, 걸치면 잘린 범위로 옮김
  export function draftLayout(d: Draft): { episodes: { no: number; height: number; panels: { id: string; top: number }[] }[]; segments: { episodeNo: number; no: number; top: number; height: number; panelIds: string[] }[] };
  export function changeCount(d: Draft, base: Manifest): number; // 상단 막대 "변경 N개"
  ```
  `draftLayout` 은 `LAYOUT.gap` 간격, 세그먼트 규칙은 `layoutStoryboard` 와 같게(패널 경계, `LAYOUT.segmentMax`) — 가능하면 layout.ts 의 세그먼트 자르기를 함수로 빼서 같이 쓴다.

- [ ] **Step 1: 실패 테스트** (`editDraft.test.ts`):
  - 2화 매니페스트(1화 e1p01·e1p02, 2화 e2p01) → `draftFromManifest` 패널 3개, episodeNo 1,1,2, textLayer 유지.
  - `insertPanel(d, null, board)` → 맨 앞, episodeNo 1. `insertPanel(d, "e1p02", note)` → e1p02 뒤, episodeNo 1(화 경계 앞). `insertPanel(d, "e2p01", …)` → episodeNo 2.
  - `newPanelId` 가 겹치지 않음.
  - `deletePanel` 후 순서 유지. 없는 id → throw.
  - `cropLayer`: 높이 600, crop {top:100,bottom:50} → 말풍선 y 200→100, y 20~60 말풍선 제거, y 80~160 은 0~60 으로 잘려 남음.
  - `draftLayout`: 패널 높이 600 ×5 가 한 화 → 세그먼트가 2,000px 를 넘지 않고 패널 경계에서 잘림; 화마다 top 이 0 부터.
- [ ] **Step 2:** FAIL 확인(모듈 없음).
- [ ] **Step 3:** 구현(순수 함수, 입력 불변).
- [ ] **Step 4:** PASS, tsc·eslint.
- [ ] **Step 5: Commit** `c2w 편집: 초안 모델(패널 넣기·바꾸기·지우기, 잘라내기, 레이아웃)`

### Task 3: 서버 그림 처리 `editRaster.ts`

**Files:**
- Create: `web/src/lib/c2w/editRaster.ts`
- Test: `web/src/lib/c2w/editRaster.test.ts`

**Interfaces:**
- Consumes: `sharpRasterizer().composePanel`, `wrapText`, `LAYOUT`, `inlineFormulas`(layout.ts 의 placeBubbles 가 latex 를 얻는 방식을 그대로).
- Produces:
  ```ts
  export const EDIT_LIMITS = { minHeight: 200, maxHeight: 2000, maxBytes: 5 * 1024 * 1024 };
  export async function checkUploadPng(bytes: Uint8Array, width: number): Promise<{ height: number } | { error: string }>;
  export function placeEditBubble(b: EditBubble): PlacedBubble; // 글을 rect 폭으로 줄바꿈, 글꼴 LAYOUT.font→minFont
  export async function rebakePanel(o: { raw: Uint8Array; base: PanelLayer; bubbles: EditBubble[]; overlay: Uint8Array | null; crop: { top: number; bottom: number } }):
    Promise<{ png: Uint8Array; layer: PanelLayer; height: number }>; // 원본+새 말풍선 굽기 → 덧그림 얹기 → 잘라내기, layer 는 cropLayer 적용
  export async function boardBackgroundPng(width: number, height: number): Promise<Uint8Array>; // 칠판 바탕(boardFrameSvg 재사용) — 모달 배경용
  ```
- [ ] **Step 1: 실패 테스트**: JPEG·폭 801·높이 150·2,100·5MB 초과 → error; 정상 PNG → height. `rebakePanel`: 800×600 원본 + 말풍선 1개 + 투명 덧그림(빨간 점) + crop {top:100,bottom:100} → 결과 800×400, 빨간 점 위치 픽셀 확인, layer.bubbles[0].rect.y 가 100 줄어듦.
- [ ] **Step 2:** FAIL. **Step 3:** 구현. **Step 4:** PASS.
- [ ] **Step 5: Commit** `c2w 편집: 업로드 검사, 말풍선 다시 굽기·덧그림·잘라내기`

### Task 4: 초안 → 새 버전 게시 `editPublish.ts`

**Files:**
- Create: `web/src/lib/c2w/editPublish.ts`
- Test: `web/src/lib/c2w/editPublish.test.ts`

**Interfaces:**
- Consumes: Task 2 `Draft`·`draftLayout`, `C2wStore`(publish, listWebtoons, saveAsset), `ObjectStorage`, `Rasterizer`(stitch·encode), Task 1 title.
- Produces:
  ```ts
  export async function publishDraft(x: { store: C2wStore; storage: ObjectStorage; rasterizer: Rasterizer; env: string; draft: Draft; actor: string; scriptId: number; bibleVersion: number }):
    Promise<{ webtoon: WebtoonRow; manifest: Manifest }>;
  ```
  동작: 활성 버전 ≠ `draft.baseVersion` → `GateError(409)`; 패널 0개 → `GateError(400)`; 패널 PNG 읽기 → 화별 stitch → 세그먼트·썸네일 `edits/v{N}/` 저장 + asset 행(segment·thumbnail); 매니페스트(rawKey: published 는 원래 값, 나머지 null; textLayer 는 초안 것, board·note 는 말풍선 없는 빈 층) 저장(자산 행 없음); `store.publish`(title = draft.title, panel_count·episode_count·alt_texts·text_layer·thumbnail_key 초안 기준).
  N 은 `max(version)+1` 을 미리 계산해 경로에 쓴다(경쟁 시 store.publish 의 버전과 다르면 다시 시도하지 말고 GateError 409).
- [ ] **Step 1: 실패 테스트**(memoryStore·memoryStorage·sharpRasterizer):
  - 기준 v1(패널 2) 게시 → 초안에 맨 앞 판서 + 1번 뒤 노트 + 1개 삭제 → `publishDraft` → v2, 패널 3, 순서·화 맞음, 세그먼트 자산 행 생김, manifest 자산 행 없음, v1 행·파일 그대로, title 반영, 판서 패널 rawKey null.
  - baseVersion 낡음 → 409, 새 행 없음. 패널 0 → 400.
- [ ] **Step 2:** FAIL. **Step 3:** 구현. **Step 4:** PASS.
- [ ] **Step 5: Commit** `c2w 편집: 초안을 새 게시 버전으로(세그먼트·썸네일·매니페스트)`

### Task 5: 서비스·DB·API

**Files:**
- Create: `web/src/lib/server/c2wEditService.ts`
- Modify: `web/src/lib/c2w/server/ensureColumns.ts` (DDL `create table if not exists c2w.webtoon_draft (concept_id bigint primary key, base_version int not null, title text, panels jsonb not null, updated_by text, updated_at timestamptz default now())`), `db/c2w-schema.sql`(있으면)
- Create: `web/src/app/api/c2w/webtoons/[conceptId]/draft/route.ts` (GET 열기·없으면 만들기, PATCH 제목, DELETE 버리기)
- Create: `web/src/app/api/c2w/webtoons/[conceptId]/draft/panels/route.ts` (POST 판서·노트 추가, PUT 패널 편집, DELETE 패널 삭제)
- Create: `web/src/app/api/c2w/webtoons/[conceptId]/draft/publish/route.ts` (POST)
- Test: 순수 부분은 Task 2~4 에서 끝; 여기서는 tsc·브라우저 확인

**Interfaces:**
- Produces(서비스):
  ```ts
  openDraft(conceptId, actor): Promise<DraftView>          // DraftView = Draft + 패널별 assetId(그림 표시용) + changeCount
  setDraftTitle(conceptId, title: string | null, actor)
  addDraftPanel(conceptId, { kind: "board" | "note"; afterId: string | null; png: Uint8Array; canvas: unknown; altText: string }, actor)
  editDraftPanel(conceptId, { id; bubbles: EditBubble[]; overlay: Uint8Array | null; overlayJson: unknown; crop }, actor) // raw 없으면 그 패널 그림을 바탕으로 덧그림만
  deleteDraftPanel(conceptId, id, actor)
  discardDraft(conceptId, actor)
  publishDraftNow(conceptId, actor): Promise<{ version: number }> // 모킹 모드 거절, job_run(kind publish, scope { source: "web-edit", baseVersion }), 성공 시 초안 삭제
  ```
  요청 본문의 PNG 는 `data:image/png;base64,…` 문자열(zod 로 길이 제한 ≈ 7MB). 저장은 `webStorage()` 가 아니라 실제 S3(`s3Storage`) — 모킹 모드면 열기부터 거절.
- [ ] **Step 1:** 구현 + DDL. 실행 중(isRunning) 개념은 편집 거절.
- [ ] **Step 2:** tsc·eslint. 크롬에서 API 직접 호출로 열기·제목·삭제·버리기 확인(게시는 Task 8 에서 화면으로).
- [ ] **Step 3: Commit** `c2w 편집: 초안 서비스·API`

### Task 6: 편집기 옮겨 오기(fabric 캔버스·수식 입력)

**Files:**
- Modify: `web/package.json` (`fabric@5.3.1`, `better-react-mathjax`, `html-to-image`; fabric 타입은 tutor-web `src/types/fabric.d.ts` 를 옮김)
- Create: `web/src/components/c2w/editor/FabricCanvas.tsx` — tutor-web `PortraitModeCanvas.tsx` 에서: 초기화·정리, `changeBackgroundImage`, `insertImageResource`(dataURL), `setTool`(select/pencil/eraser), `setBrushColor/Width`, `addText`, `addRect/addCircle/addLine/addArrow`, `setLinedBackground`, 선택 삭제·잘라내기·붙이기, 실행 취소(JSON 스냅샷), `toJSON/loadJSON`, `toDataURL`. 업로드·녹화·장면·돋보기·가지 코드는 가져오지 않는다.
- Create: `web/src/components/c2w/editor/MathInput.tsx` — tutor-web `components/math/form.tsx` 의 입력·MathJax 미리보기·`toPng` 캡처만(업로드 없음), `color` prop.
- Create: `web/src/app/fonts.ts` 또는 기존 폰트 설정 위치에 나눔손글씨 펜(`next/font/google` `Nanum_Pen_Script`, CSS 변수) — 이 버전 Next 의 next/font 문서 확인
- Create: `web/src/app/concept2webtoon/editor-lab/page.tsx` (임시 확인 페이지, Task 8 끝에 지운다)

- [ ] **Step 1:** 의존성 설치(`npm i fabric@5.3.1 better-react-mathjax html-to-image`), 옮기기.
- [ ] **Step 2:** tsc·eslint. 크롬 editor-lab 에서: 글 쓰기·연필·지우기·도형·수식(`$x^2+1$`) 넣기·실행 취소·PNG 내보내기 확인(스크린샷).
- [ ] **Step 3: Commit** `c2w 편집: tutor-web 캔버스·수식 입력 옮겨 오기(fabric 5.3.1)`

### Task 7: 모달 3종

**Files:**
- Create: `web/src/components/c2w/editor/BoardNoteModal.tsx` (`mode: "board" | "note"`, 높이 선택, 저장 → `{ png, canvas, altText }`)
- Create: `web/src/components/c2w/editor/PanelEditModal.tsx` (원본 그림 바탕 + 말풍선 객체(둥근 사각형+글 묶음, 더블클릭 글 고치기, 추가·삭제·잘라내기/붙이기) + 덧그림 + 위·아래 잘라내기 핸들; 저장 → `{ bubbles, overlayPng(말풍선 숨기고 배경 없이 내보낸 투명 PNG), overlayJson, crop }`)
- Modify(Task 3): 칠판 바탕은 `GET /api/c2w/webtoons/[id]/draft/board-bg?h=` 또는 클라이언트 SVG — 빌더 선택(설계 "빌더에게 남긴 것")

- [ ] **Step 1:** 구현. 저장 결과 PNG 폭이 웹툰 폭인지 클라이언트에서도 확인.
- [ ] **Step 2:** editor-lab 에서 세 모달을 띄워 저장 결과(내보낸 PNG·JSON)를 확인, 노트 손글씨 폰트·판서 분필색 스크린샷.
- [ ] **Step 3: Commit** `c2w 편집: 판서·노트·패널 편집 모달`

### Task 8: 뷰어 편집 모드 화면

**Files:**
- Create: `web/src/components/c2w/ViewerEditClient.tsx` — 상단 막대(편집 중 · v{기준} 기준 · 변경 N개 · 게시 · 초안 버리기 · 나가기, 작업 화면 재게시 안내), 제목 입력, 맨 위 버튼 줄(오른쪽: 판서 추가·노트 패널 추가), 패널마다 그림 + 아래 버튼 줄(오른쪽: 패널 편집·판서 추가·노트 추가·삭제)
- Modify: `web/src/app/concept2webtoon/view/[conceptId]/page.tsx` — "수정" 버튼(이전 버전 `?v=` 보기 중에는 숨김), `?edit=1` 이면 편집 모드(초안 열기)
- Delete: `web/src/app/concept2webtoon/editor-lab/`
- Modify: `docs/COMPONENTS.md`, `docs/specs/concept2webtoon.md`(뷰어 편집 절)

- [ ] **Step 1:** 구현.
- [ ] **Step 2:** 크롬 #491(활성 v3): 수정 → 제목 변경 → 맨 앞 판서 추가 → 1번 패널 뒤 노트 추가 → 2번 패널 말풍선 글 고치고 잘라내기 → 한 패널 삭제 → 게시. 확인: 새 버전 v4, 버전 목록, 제목, 순서, 이전 v3 그대로(`?v=3`). **실제 게시는 사용자 허락 후**(dev 게시본이 바뀜) — 허락 전에는 게시 직전까지와 초안 버리기만.
- [ ] **Step 3:** 전체 `npm run test:c2w`, tsc, eslint.
- [ ] **Step 4: Commit** `c2w 뷰어: 편집 모드(제목·판서·노트·패널 편집, 초안 게시)`
