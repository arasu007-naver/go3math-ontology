# c2w 템플릿별 beat 구성 — 설계

## 의도
웹툰 스크립트의 단계(beat) 구성을 원고 템플릿에 맞춘다. 지금은 원고가 '순서'·'열거' 템플릿이어도
개념 설명용 6 beat(hook → … → summary_quiz)가 강제되어 원고와 맞지 않는 장면이 끼어든다.

- **default**: 지금의 6 beat 그대로(동작·프롬프트 버전 불변).
- **순서(steps)**: 문제풀이·학습에서 차례로 해야 하는 일. 전체 흐름을 먼저 보이고 단계마다 이야기한다.
- **열거(list)**: 순서 없는 항목들. 전체 목록을 먼저 보이고 항목마다 이야기한다.

## 목표 / 비목표
- 목표: 템플릿마다 beat 목록·지시문·검증을 다르게. default 결과·기존 저장 스크립트는 바뀌지 않는다.
- 비목표: 화면에 템플릿 선택 UI 추가(원고 첫 줄로 정한다), beat 한국어 표시명, 새 템플릿 추가 UI.

## 접근
1. **원고 첫 줄로 템플릿 판별 + 템플릿별 beat 명세(선택)**: `[템플릿] 순서|열거` → steps|list, 없으면 default.
   단계·항목 수는 원고에서 센다. 화면 변경 없음, 기존 원고 템플릿(`buildManuscript`)과 바로 맞물린다.
2. 화면에 템플릿 선택 상자 추가 → API·작업 행에 template 필드 저장: 저장 스키마·API 변경이 커지고 원고와 선택이 어긋날 수 있다.
3. 6 beat 를 선택 사항으로 완화: 순서·열거의 "전체 → 개별" 구조를 강제할 수 없다.

## 설계
- `beats.ts`(새 파일)
  - `TEMPLATES = ["default","steps","list"]`, `detectTemplate(manuscript?)`: 첫 비어 있지 않은 줄이 `[템플릿] 순서|열거`.
  - `countUnits(manuscript, template)`: steps = `N단계:` 로 시작하는 줄의 서로 다른 N 개수, list = `[칠판 내용]` 구역의 `- ` 줄 수. 0 이면 개수 검사 생략.
  - `beatSpec(manuscript?)` → `{ template, beats, count }`. beats:
    - default: hook, intuition, definition, example, misconception, summary_quiz
    - steps: overview → step × N → recap
    - list: overview → item × N → recap
  - beat 마다 한 줄 목적 설명(`BEAT_GUIDE`)을 두고 지시문에 넣는다.
- 타입: `BeatKind` = 세 템플릿 beat 의 합집합. `Beat`·`Panel` 에 `index?: number`(단계·항목 번호), `Beat` 에 `title?: string`.
- 검증(`validateOutline(j, spec)`, `codeCheck(sb, spec)`; spec 생략 시 default):
  - 모든 beat 가 템플릿 목록 안, overview 맨 앞·recap 맨 끝, 각 구간 존재.
  - steps: step 의 index 가 1부터 감소 없이 이어지고 1..N 모두 등장(패널은 같은 단계가 이어서 여러 컷 허용).
  - list: item 의 index 1..N 모두 등장(순서 무관).
  - count 가 있으면 N 과 같아야 한다. 퀴즈 문제/답 분리 검사는 default 만.
- 프롬프트: 개요·스크립트·수정 지시문과 스키마의 kind enum 을 spec 으로 만든다. 프롬프트 버전은
  default 그대로, steps·list 는 `+steps`/`+list` 를 붙여 기존 캐시와 분리.
- 실행기: `runScriptStage` 가 원고로 spec 을 만들어 요청·검증에 넘긴다. `editScript` 는 이전 스크립트의 원고로 spec 을 만든다.
- 모킹 어댑터: 요청 스키마의 kind enum 으로 템플릿 beat 를 따라 만든다(dev 의 모킹 모드에서 순서·열거도 끝까지 돈다).
- 화면: 교육 개요·패널 목록에 `step 2` 처럼 번호를 함께 보인다.
- 스펙 문서(`docs/specs/concept2webtoon.md`) §1·§5·§6 갱신.

## 빌더에게 맡김
- 정규식 세부, BEAT_GUIDE 문구, 테스트 구성.
