# c2w (concept2webtoon) 스키마·운영 메모

스펙: [`docs/specs/concept2webtoon.md`](specs/concept2webtoon.md) (v1.0). 코드: `web/src/lib/c2w`, 검토 화면 `/concept2webtoon`, CLI `npm run c2w`.

## 1. 읽는 원본(실제 이름, dev 조회 2026-12-13)

이름은 `web/src/lib/c2w/schema-names.ts` 한 곳에 둔다. 개념 마스터·순서 키는 p2c 의 `KG` 를 재사용한다.

| 데이터 | 테이블 | dev 수량(2026-12-13) | 비고 |
|---|---|---|---|
| 개념 | `kg.math_concepts` | 530 | `source_id` = legacy `math_concepts.id`(병합 시 `merged_source_ids`) |
| 개념→단원(활성 주) | `kg.concept_unit_edges` | 530 / 고등 `L4-H*` 427 | 스펙의 427 과 같다 |
| 선수 개념 | `kg.concept_prerequisites` | 493 | src 가 앞 |
| 성취기준 | `kg.concept_achievements` | **0** | 비어 있어 개요의 학습 목표는 모델이 본문에서 쓴다 |
| 색인 | `kg.book_index` | 2,479 | |
| 색인→개념 | `kg.book_index_concept_edges` | 테이블 있음, **활성 0** | i2c `apply` 전. D15 기본값대로 색인 묶음 없이 진행(`no_index_bundle`) |
| 딕셔너리 / 플래시카드 / 퀴즈 | `kg.dictionary` / `kg.flashcards` / `kg.quizzes` | 2,223 / 2,319 / 2,535 | `book_index_id` 로 색인에 연결 |
| 문제→개념 | `p2c.problem_result` | auto_confirmed 5,396 · reviewed 547 · overridden 818 · human_review 278 · skipped 40 | `primary_concept_id` 는 text |
| 문제 본문 | MariaDB `mathdb.question_units` | — | 읽기 전용(p2c `legacy.ts`) |

파일럿 대상(`plan --scope pilot`, 고등 앞 10개) dry-run 결과: 10개 모두 `no_index_bundle`, 대표 문제 있음 7 / 없음 3, 묶음 평균 약 1,300자.

## 2. 쓰는 테이블 (`web/db/c2w-schema.sql`, `npm run db:c2w`)

- 작업 스키마 `c2w`: `job_run`, `concept_job`(개념당 1행), `script`(버전, 덮어쓰지 않음), `model_call`(모든 호출, 성공 호출은 `input_hash` 유니크),
  `asset`, `character_bible`, `review`(사람 게이트의 모든 동작), `config`(단가 `pricing`).
- `c2w.script.manuscript text`(nullable): 사람이 쓴 원고 스크립트 원문. 원고로 만든 스크립트에만 저장하고(`editScript` 새 버전은 이어받음), 기존 행은 NULL 로 둔다. `GET /api/c2w/manuscripts` 가 이 열이 있는 행을 최신순으로 돌려주며 부분 인덱스 `c2w_script_manuscript` 를 쓴다. 웹 서버가 첫 c2w 요청 때 이 열과 인덱스를 자동으로 보장한다(멱등 DDL).
- 게시 테이블 `kg.concept_webtoons`: 개념당 활성 1행(부분 유니크 인덱스). 새 버전은 기존 활성 행을 내리고(`superseded_*`) 새 행을 넣는다.
- 스펙과 다른 점: `job_run.created_by`, `asset.kind = 'manifest'`, `concept_job.status` 에 `paused`(예산 초과, §12.3) 추가. 각 상태 열에 CHECK.
- `kg.work_log.category` 에 `webtoon` 추가(D11)는 공용 테이블 CHECK 변경이라 `web/db/c2w-worklog.sql` 로 분리했다. `npm run db:c2w -- --worklog` 로만 적용한다.
  **2026-12-13 dev 에는 `c2w-schema.sql` 만 적용했다(work_log 변경은 미적용).**

## 3. 상태 머신과 게이트

```
pending → bundled → outlined → scripted → (검증·수정 1회) → script_review | verify_failed
  ★ 사람 승인(검토 화면) → script_approved → render → rendered → compose → qa_review
  ★ 게시 승인(검토 화면) → approved → publish → published
반려 → rejected / 모델·스키마 실패 → error / 예산 초과 → paused / 본문 없음 → skipped_no_content
```

- 승인은 검토 화면(`POST /api/c2w/review`)에서만 한다. CLI 에는 `--approve` 가 없다.
- `render` 는 `script_approved` 만, `publish` 는 `approved` 만 실행한다. 다른 상태면 거부하고 이미지 호출 0회(T9).
- 사람이 고친 스크립트(`manual_edit`)는 재실행이 덮어쓰지 않는다. 스크립트가 바뀌면 이전 스크립트의 asset 은 `stale`.
- 같은 묶음(`input_hash`)·같은 작성/검증 모델이면 기존 스크립트를 그대로 쓰고, 모델 호출은 `model_call` 캐시로 0회(T10).

## 4. 웹 진입점: 개념 목록의 카툰 FAB

- `/legacy2ontology` 각 개념 항목의 수정 요청(렌치) 버튼 왼쪽, 그리고 `/graph` 인스펙터 '수학 개념' 카드의 `as Webtoon Source` 버튼.
  `POST /api/c2w/queue { legacyId } | { conceptId }` 를 부르면 `c2w.concept_job` 에 `pending` 행만 넣는다(`c2wService.addConceptToList`).
  신규 201 `added=true`, 이미 있으면 200 `added=false`(아무것도 바꾸지 않음). KG 로 이전되지 않은 개념은 404. job_run·모델 호출·묶음 생성은 없고 폴링도 하지 않는다.
- 실제 작업은 `/concept2webtoon` 의 `작성` 버튼(`POST /api/c2w/jobs { conceptId, manuscript }`)이 시작한다. 웹에서 시작한 작업은 묶음 → 개요 → 스크립트 → 검증까지만
  백그라운드로 돌고 `script_review` 에서 멈춘다. 이미지 어댑터를 넘기지 않는다.
- 실행 모드(`c2wService.runMode`): `C2W_MOCK_MODELS=1` → 모킹(유료 호출 0) / `C2W_WEB_CALL_MODELS=1` → 실제 모델 / 그 외 dry-run(묶음만, 모델 호출 0).
  **기본은 dry-run** 이다.

### 4.1 검토 화면의 렌더·합성 버튼(dev 전용)

- `script_approved` 면 "패널 렌더", `rendered` 면 "합성" 버튼(`c2wImageService`, `GET/POST /api/c2w/jobs/[conceptId]/run { step }`). 게이트는 러너가 다시 확인한다.
- 렌더 실행 모드: `C2W_MOCK_MODELS=1` → 모킹(유료 호출 0, 그림은 서버 메모리, dev S3 에 올리지 않음) / `C2W_WEB_RENDER=1` → 실제 이미지 호출 / 그 외 꺼짐(버튼이 이유를 보여 줌).
  **기본은 꺼짐.**
- 실제 호출이면:
  - 승인된 캐릭터 바이블이 있어야 한다.
  - 화면이 남은 패널 수 × 장당 추정(`C2W_WEB_IMAGE_EST_USD`, 기본 Gemini 2K $0.0504)을 보여 주고, 사람이 확인해야 시작한다. 서버도 `confirmedUsd ≥ 예상` 을 확인한다.
  - 1회 예산 `C2W_WEB_RENDER_BUDGET_USD`(기본 $2)에 닿으면 남은 패널은 그리지 않고 `budget` 사유를 단다. 다시 누르면 이어서 그린다(예산 중단은 CLI 의 `--budget` 에도 적용).
- 글자 검출기·이미지 공급자 설정은 CLI 와 같다. 합성은 모델을 부르지 않는다.
- 미리보기는 합성 패널이 있으면 그 그림(`/api/c2w/assets/[id]`)을, 없으면 레이아웃 상자를 보여 준다.

## 5. CLI

`npm run c2w -- <plan|bundle|script|verify|render|compose|qa|publish|bible|report> [--scope pilot|ids|unit|all] [--ids] [--unit] [--call-models] [--write] [--env dev|prod] [--confirm-prod] [--budget]`

- 플래그가 없으면 dry-run: 묶음·개요 프롬프트를 `web/reports/c2w-dryrun-*.jsonl` 에 쓴다(DB 쓰기 0, 모델 호출 0).
- `--call-models` 만: 모델은 부르되 DB 에는 쓰지 않는다(읽기는 DB, 쓰기는 메모리). `--write` 는 `--call-models` 와 함께.
- `--env prod` 는 `--write --confirm-prod` 가 모두 있어야 하고, 없으면 DB 에 연결하지 않고 exit 2(T17).

## 6. 합성 래스터화(compose)

`runCompose` 는 `ctx.rasterizer`(`raster.ts` 의 `sharpRasterizer`)와 읽을 수 있는 저장소(`ObjectStorage.get`)가 있으면 이미지를 굽는다. CLI 는 항상 넘기고, 웹은 넘기지 않는다.

| 산출물 | 키(`webtoon/{env}/concepts/{id}/v{version}/` 아래) | asset kind |
|---|---|---|
| 합성 패널 PNG(폭 800, 레이아웃 높이) | `panels/{panelId}.png` | `panel_composed` |
| 화 스트립(WebP, 16,383px 넘으면 PNG) | `episodes/{no}/strip.webp` | `episode_strip` |
| 세그먼트 WebP(패널 경계, ≤2,000px, ≤1.5MB: 품질 85→75→65→55) | `episodes/{no}/seg-{n}.webp` | `segment` |
| 썸네일 WebP(첫 패널, 폭 400) | `thumbnail.webp` | `thumbnail` |
| manifest(`rasterVersion`, 각 키·바이트) | `manifest.json` | `manifest` |

- 말풍선: speech(둥근 사각 + 꼬리), thought(구름 점), shout(뾰족), narration(사각 박스). 꼬리는 아래, 공간이 없으면 위.
- 글자: SVG `<text>` 를 librsvg 가 그린다. 글꼴은 `C2W_FONT_FAMILY`(기본 Noto Sans KR → Noto Sans CJK KR → Apple SD Gothic Neo → NanumGothic).
  **배포 이미지에는 Noto CJK 글꼴(fontconfig)이 있어야 한다.** 없으면 한글이 두부(□)로 나온다.
- 수식: 문법 검사는 KaTeX, 그리기는 MathJax(`@mathjax/src`) 경로 SVG(글꼴 불필요). 대사 속 `$..$` 는 줄 안에, `formulas` 는 흰 바탕 상자에.
  조각 폭은 같은 글꼴로 그려 잘라서 잰다(`measureText`).
- 자동 QA 추가 코드: `formula_render_failed`, `segment_too_large`, 원본 그림 없음(`text_layer_missing`) → `human_review`.
- 예약 영역이 없는 말풍선은 글에 맞춰 폭을 줄이고 앞 말풍선 아래로 내린다(겹침 방지). 예약 영역끼리 겹치면 그대로 `bubble_overlap`.
- 테스트(`raster.test.ts`)는 글꼴이 기계마다 달라 골든 이미지 대신 크기·픽셀 표본·결정성(같은 입력 → 같은 바이트)으로 확인한다.

## 7. 캐릭터 바이블(bible)

`npm run c2w -- bible [--bible-file x.json] [--regen seoyeon:front,..] [--call-models] [--write]`

- 바이블 내용은 `bible.ts` 의 `DEFAULT_BIBLE`(D4: seoyeon 질문 학생, minjun 설명 학생, teacher). 고치려면 JSON 으로 저장해 `--bible-file` 로 넘긴다(`validateBible` 이 확인).
- 시트 19장: 인물마다 정면·측면·3/4·전신·표정(5칸), 배경 참조 4장(교실·칠판·책상·야외). 정면을 먼저 그리고 나머지는 정면을 참조 이미지로 넣는다.
- 플래그 없음: 시트 프롬프트만 `reports/c2w-dryrun-bible-*.jsonl`(예상 약 $0.96). `--call-models` 만: PNG 를 `reports/c2w-bible-<날짜>/` 에 저장(DB·S3 쓰기 0).
  `--call-models --write`: S3 `webtoon/{env}/bible/v{n}/{인물}/{view}.png` + `c2w.asset`(character_sheet·style_ref, concept_id 없음, panel_id = 시트 키, panel_hash = 시트 해시) + `c2w.character_bible` 새 버전(미승인).
- 같은 내용의 미승인 최신 버전이 있으면 이어서 채운다. 같은 시트 해시는 다시 그리지 않는다(호출 0). `--regen 키` 는 그 시트를 새로 그리며, 정면이 바뀌면 같은 인물의 다른 시트도 다시 그린다.
- 호출 기록은 `c2w.model_call`(stage `image`, concept_id NULL, panel_id `bible:<키>`, prompt_version `c2w-bible-v1`).
- **승인은 `/concept2webtoon/bible` 에서만**(`POST /api/c2w/bible`). 19장이 모두 있어야 승인된다. 승인본은 고치지 않고, 바꾸려면 새 버전을 만든다.
- 렌더(`render --call-models`)는 승인된 최신 버전을 읽어 패널마다 등장 인물 시트(전신 → 정면 순, 최대 4장, 남으면 배경)를 참조로 넣고,
  프롬프트 앞에 화풍·등장 인물 설명(좌우 소품 포함)을 붙인다. 바이블 해시가 panel_hash 에 들어가 바이블이 바뀌면 패널을 다시 그린다.
  실제 이미지 호출인데 승인본이 없으면 exit 2(모킹은 바이블 없이 진행).
- 시트 미리보기: `GET /api/c2w/assets/[id]`(로그인 필요, 비공개 버킷을 서버가 읽음).

## 8. 이미지 안 글자 검출

대사·수식은 합성 단계가 넣으므로 생성 그림(패널·바이블 시트)에는 글자가 없어야 한다. `render`·`bible` 을 `--call-models` 로 돌리면 그림마다 한 번 검사한다.

- 검출기: Gemini 비전(`adapters/detect.ts`, 모델 `C2W_TEXT_DETECT_MODEL` 없으면 `GEMINI_MODEL`). 그림을 긴 변 1,536px JPEG 로 줄여 보내고
  `{ has_text, confidence, items: [{ text, kind }] }` 를 받는다(kind: letters·digits·math·speech_bubble·watermark·sign·other).
  확신도 `C2W_TEXT_DETECT_MIN`(기본 0.5) 미만이면 글자 없음으로 본다. 글자처럼 보이는 가짜 문자도 글자로 센다.
- 글자 있음 → 다시 그린다(최초 1 + 재생성 2, T12). 세 번 다 글자면 그 컷은 실패(`text_in_image` + `human_review`)로 남고 사유에 검출된 글자를 적는다.
- 검출기 오류(키 없음·HTTP·형식 오류) → 그림은 저장하고 `human_review`(렌더 `detectFailed`, 바이블 `needsReview`). 통과로 치지 않는다.
- 기록: `c2w.model_call` stage `qa_vision`, prompt_version `c2w-detect-v1`, output 에 판정. 같은 그림·모델·프롬프트 버전이면 기록을 다시 써 호출 0.
- `C2W_MOCK_MODELS=1` 이면 항상 글자 없음(유료 호출 0). `C2W_TEXT_DETECT=off` 면 끈다(그때는 검토 화면에서 사람이 본다).
- 비용: 그림당 입력 수백 토큰 + 출력 수십 토큰(Gemini 단가, `c2w.config.pricing.gemini`). 재생성하면 검사도 다시 한다.

## 9. 이미지 공급자(D5 비교)

- 기본 Gemini(`gemini-nano-banana-3`). `C2W_IMAGE_PROVIDER=openai` 면 OpenAI GPT Image(`adapters/openaiImage.ts`, 모델 `C2W_IMAGE_MODEL` 없으면 `gpt-image-2.5-sunburst`).
  다른 값이면 시작하지 않는다(몰래 다른 공급자로 바꾸지 않음). 키는 `OPENAI_API_KEY`(.env)만, `Authorization` 헤더로만 보낸다.
- 참조 시트가 없으면 `POST /v1/images/generations`, 있으면 `POST /v1/images/edits`(JSON `images[]` 에 base64 data URL). 패널 참조는 공급자와 상관없이 같은 규칙으로 최대 4장(비교를 같게).
- 크기: 패널 비율을 1:3~3:1 로 자르고 긴 변을 `C2W_IMAGE_SIZE`(1K 1024 / 2K 2048 / 4K 3840)에 맞춰 16의 배수로(픽셀 655,360~8,294,400). `quality` 는 `C2W_OPENAI_QUALITY`(기본 auto).
- 응답 `data[0].b64_json` → PNG. `moderation_blocked` → `safety_block`(러너가 프롬프트를 한 번 완화해 재요청), 429·5xx 는 재시도, 키가 없으면 `not_configured`.
- 단가 `openai_image`: 입력 $8 / 출력 $30 per 1M(이미지 입력 기준, 텍스트 입력 $5 몫은 약간 높게 잡힘). 비용은 공급자별 키(`{provider}_image`)로 계산한다.
- 출처(2026-12-13 확인): developers.openai.com/api/reference/resources/images/methods/generate, …/edit, docs/guides/image-generation.

## 10. 아직 하지 않은 것

- `/api/webtoons/[conceptId]` 의 서명 URL(비공개 버킷): manifest 키만 돌려준다.
- 단가: `c2w.config.pricing` 이 없으면 코드 기본값(Gemini·Claude 는 e2c 단가, 이미지 출력 $30/1M). 파일럿 전에 공식 요금표로 확인해 넣는다.
