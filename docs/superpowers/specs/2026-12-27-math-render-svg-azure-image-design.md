# 개념·문제 하이브리드 렌더링(서버사이드 MathJax SVG + Azure Blob 이미지 링크) 설계

- **작성일**: 2026-12-27
- **목적**:
  1. **웹 프론트 렌더링 속도·안정성 확보**: 클라이언트 MathJax JS 파싱·조판 비용(지연·깜빡임)을 제거하고, 반응형·다크모드·텍스트 복사·검색을 그대로 유지한다.
  2. **외부 공유·임베드용 이미지 링크 제공**: 카카오톡·SNS·앱 웹뷰·외부 문서 등 MathJax가 없는 환경에서도 링크 하나로 개념·문제를 동일하게 표시한다.
- **적용 대상**: `kg.math_concepts`(활성 개념 약 696건) 및 `kg.problems`(활성 문제 약 3,400건) — 총 약 4,100건
- **선택 아키텍처**: **접근 A (2트랙 하이브리드)** + **Azure Blob Storage** 신규 업로드 연동

---

## 1. 전체 아키텍처

```mermaid
flowchart LR
    SRC["원본 HTML + LaTeX<br/>(kg.math_concepts / kg.problems)"]
    HASH["SHA-256 내용 해시 계산<br/>(rendered_hash)"]

    SRC --> HASH
    HASH -->|"Track 1: 웹 프론트 (즉시)"| SVG["@mathjax/src 서버사이드 SVG 변환<br/>(web/src/lib/c2w/mathSvg.ts 패턴 재사용)"]
    SVG --> PG["kg.rendered_assets 테이블<br/>(rendered_svg_html) + Redis KG 캐시"]
    PG --> UI["프론트 페이지<br/>(MathJax JS 실행 0ms, 반응형·복사 유지)"]

    HASH -->|"Track 2: 외부 링크·공유 (배치/온디맨드)"| PW["Playwright 헤드리스 Chromium<br/>카드 HTML → WebP(2x) 렌더"]
    PW --> AZ["Azure Blob Storage<br/>rendered/{entity}/{id}-{hash8}.webp<br/>(Cache-Control: immutable)"]
    AZ --> URL["kg.rendered_assets.image_url<br/>(외부 공유·OG·카드 링크 제공)"]
```

### 왜 `html-to-image` 대신 2트랙(MathJax SVG + Playwright)인가
- `html-to-image`는 브라우저 DOM 기반이라 4,100건 일괄 배치 생성이 어렵고, 본문 내 기존 Azure Blob `<img>`의 CORS 오염 및 MathJax CHTML 웹폰트 누락이 빈번하다.
- 반면 이미 설치된 `@mathjax/src` v4의 서버사이드 SVG 출력은 웹 UI에서 **JS 0ms·무한 해상도·반응형·텍스트 복사**를 모두 보장하며, 외부 링크용 이미지는 **Playwright**가 실제 Chromium 엔진으로 렌더링하므로 웹폰트·수식·본문 이미지를 100% 정확하게 캡처한다.

---

## 2. DB 스키마 설계 (`kg.rendered_assets`)

기존 `kg.math_concepts`·`kg.problems` 테이블 스키마를 오염시키지 않고 독립 자산 테이블을 신설한다.

```sql
CREATE TABLE IF NOT EXISTS kg.rendered_assets (
  entity_type       TEXT NOT NULL CHECK (entity_type IN ('concept', 'problem_body', 'problem_solution')),
  entity_id         BIGINT NOT NULL,
  content_hash      TEXT NOT NULL,              -- 입력 HTML+LaTeX의 SHA-256 앞 16자
  rendered_svg_html TEXT,                       -- Track 1: 서버사이드 MathJax 인라인 SVG 포함 HTML
  image_url         TEXT,                       -- Track 2: Azure Blob 공개 URL
  image_blob_path   TEXT,                       -- 예: rendered/concepts/1873-a1b2c3d4.webp
  image_width       INT,
  image_height      INT,
  render_version    SMALLINT NOT NULL DEFAULT 1, -- 카드 CSS/레이아웃 변경 시 범프
  rendered_at       TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (entity_type, entity_id)
);

CREATE INDEX IF NOT EXISTS rendered_assets_hash_idx
  ON kg.rendered_assets (entity_type, content_hash);
```

- **문제 분리**: 문제 본문(`problem_body`)과 풀이/해답(`problem_solution`)을 분리해, 프론트에서 "해답 펼치기" 시점이나 풀이 링크 공유 시 독립적으로 서빙한다.
- **변경 감지**: `content_hash` + `render_version`이 현재 DB 본문 해시와 일치하면 SVG 변환과 Azure 업로드를 모두 스킵(멱등성 보장).

---

## 3. Track 1: 서버사이드 MathJax SVG (웹 프론트)

- **재사용 모듈**: `web/src/lib/mathjaxHtml.ts` 및 `web/src/lib/c2w/mathSvg.ts`의 `@mathjax/src` 설정(`TeX` + `SVG` + `liteAdaptor`)을 공용 서버 유틸 `web/src/lib/server/mathjaxSvgRender.ts`로 추출한다.
- **변환 흐름**:
  1. HTML 내 `\( ... \)`, `\[ ... \]`, `$ ... $`, `$$ ... $$` 및 AsciiMath 백틱(기존 레거시 본문)을 `@mathjax/src` SVG로 치환한다.
  2. `<mjx-container>` 인라인 SVG가 삽입된 정적 HTML을 `kg.rendered_assets.rendered_svg_html`에 저장한다.
  3. 조회 시 `mathOntologyQueries.ts`·`kgGraphQueries.ts`가 `rendered_svg_html`을 함께 반환하고 Redis KG 캐시(`kgCache.ts`)에 적재한다.
  4. 프론트(`MathView`, `ConceptCardStack`, `QuestionCard`)는 `rendered_svg_html`이 있으면 MathJax 런타임 호출을 생략하고 즉시 렌더링한다. (미생성 건만 기존 클라이언트 MathJax로 폴백)

---

## 4. Track 2: Playwright → Azure Blob 이미지 링크

- **의존성 및 환경변수**:
  - `@azure/storage-blob` 패키지 추가 (`web/package.json`)
  - `playwright` (devDependency 또는 배치 스크립트 전용)
  - 환경변수 (`web/.env.example`에 키 추가, 실제 값은 `web/.env`에만 저장):
    - `AZURE_STORAGE_CONNECTION_STRING` (또는 `AZURE_STORAGE_SAS_URL`)
    - `AZURE_STORAGE_CONTAINER` (기본: `qoollastoragecontainer`)
    - `AZURE_RENDER_PREFIX` (기본: `rendered`)
    - `AZURE_PUBLIC_BASE_URL` (기본: `https://qoolla1storage1account.blob.core.windows.net/qoollastoragecontainer`)
- **렌더링 규격**:
  - 카드 폭: `720px` (고정, 패딩 `28px`, `deviceScaleFactor: 2` → 실제 1440px 선명도)
  - 포맷: `WebP` (품질 88, PNG 대비 약 60~70% 용량 절감; 호환 필요 시 옵션으로 PNG 지원)
  - 입력 HTML은 Track 1의 `rendered_svg_html`을 그대로 사용하므로 Playwright가 외부 MathJax CDN/폰트를 기다릴 필요 없이 **로컬 인라인 SVG만으로 고속·무오류 캡처**한다.
  - 업로드 헤더: `Content-Type: image/webp`, `Cache-Control: public, max-age=31536000, immutable`
  - Blob 경로: `{AZURE_RENDER_PREFIX}/{entity_type}/{entity_id}-{content_hash8}-v{render_version}.webp`
- **배치 & 온디맨드 동기화**:
  - **초기/정기 배치 CLI**: `npm run render:assets -- [--svg-only] [--images] [--write] [--concurrency=4]`
    - 기본은 드라이런(변경 대상 건수만 리포트), `--write` 시 해시가 바뀐 항목만 증분 생성·업로드.
  - **실시간 동기화 훅**: `/api/external/legacy-sync` 및 개념/문제 수정 API에서 본문이 갱신되면 해당 `entity`의 Track 1 SVG를 즉시 재생성하고, 이미지 URL은 온디맨드 API(`/api/render/image?type=concept&id=...`) 첫 요청 또는 백그라운드 큐에서 재생성 후 Azure에 반영한다.
  - **UI 노출**: 개념 카드·문제 카드에 **"이미지 링크 복사"** 버튼을 추가해 `image_url`을 원클릭 복사할 수 있게 제공한다.

---

## 5. 단계별 구현 로드맵

1. **Phase 1 (DB + Track 1 SVG)**: `kg.rendered_assets` DDL 적용, 서버사이드 `mathjaxSvgRender.ts` 구현, 전체 4,100건 SVG 백필, 프론트(`MathView`·`QuestionCard`·`ConceptCardStack`) 0ms 즉시 렌더링 적용 + Redis 캐시 갱신.
2. **Phase 2 (Track 2 Azure Blob 이미지)**: `@azure/storage-blob` 업로드 모듈, Playwright 배치 렌더러 CLI, 온디맨드 이미지 API(`/api/render/image`) 및 "이미지 링크 복사" UI 버튼 추가.
3. **Phase 3 (자동 동기화)**: `/api/external/legacy-sync` 및 편집 경로에 해시 기반 자동 재렌더 훅 연결.
