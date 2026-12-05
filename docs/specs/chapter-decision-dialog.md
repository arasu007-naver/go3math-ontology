# legacy2ontology: 선택한 개념들을 한 단원에 연결하는 ChapterDecisionDialog

## 배경과 목적
- 화면 구조: **Legacy2OntologyPage**(`web/src/app/legacy2ontology/page.tsx`) → **Legacy2OntologyClient**(`web/src/components/l2o/Legacy2OntologyClient.tsx`). 행마다 체크박스로 개념을 고를 수 있고(`selected`), 고른 개념이 있으면 하단 선택 막대(SelectionActionBar)에 "같은 개념으로 묶기"가 나옵니다.
- 지금 사람이 단원을 정하는 방법은 행마다 '결정' 버튼 → **UnitDecisionDialog** → `POST /api/l2o/override` 뿐입니다. 한 번에 그룹 하나만 처리됩니다(**l2oOverride** `web/src/lib/server/l2oOverride.ts`의 `overrideUnit`).
- 목적: 여러 개념을 체크한 뒤, 새 대화상자에서 2022 개정 과목 → 단원을 골라 '확인' 한 번으로 그 개념들을 모두 그 단원에 연결합니다.
- 연결 대상은 **체크한 개념만**입니다. 체크하지 않은 같은 묶음의 멤버는 연결되지 않습니다.

## 검토한 방법
1. **새 대화상자 + 일괄 API (채택)**: 선택 막대에서 여는 ChapterDecisionDialog. 과목 버튼 → 단원 칩(단일 선택) → 확인. 사용자가 제안한 방법이고, 여러 개념을 한 번에 처리하는 목적에 맞습니다.
2. 기존 UnitDecisionDialog에 groupIds 여러 개를 받게 확장: 트리·검색 UI가 그룹 하나 결정에 맞춰져 있고 선택기 후보·투표 표시가 여러 그룹에는 의미가 없어 제외.
3. 단원을 먼저 고르고 개념을 검색해 붙이는 단원 중심 화면: 새 페이지 규모라 제외.

## 범위
### 하는 것
- **ChapterDecisionDialog** (`web/src/components/l2o/ChapterDecisionDialog.tsx`) 새로 만들기.
- **Legacy2OntologyClient**의 선택 막대에 '단원에 연결' 버튼 추가.
- `GET /api/l2o/units` (전체 단원 목록), `POST /api/l2o/bind` (일괄 연결) 추가.
- 서버 함수 `bindConcepts` 추가(`web/src/lib/server/l2oBind.ts`).
- `UnitDecisionDialog`의 `SUBJECT_ORDER`·`buildUnitTree`를 공용 파일(`web/src/lib/l2o/unitTree.ts`)로 옮겨 두 대화상자가 함께 씁니다.
- `docs/COMPONENTS.md`에 새 컴포넌트·라우트·유틸 항목 추가.

### 하지 않는 것
- DB 스키마 변경 없음. 기록은 기존 `l2o.unit_override`·`l2o.dedupe_history`·`kg.*` 를 그대로 씁니다.
- 주 단원 하나만 정합니다. 부 단원(`is_primary=false`) 연결은 하지 않습니다.
- UnitDecisionDialog·'결정' 버튼 동작은 바꾸지 않습니다.
- 원본 MariaDB는 읽기만 합니다.

## 변경할 동작
1. **선택 막대**
   - '같은 개념으로 묶기' 옆에 '단원에 연결' 버튼. 누르면 ChapterDecisionDialog를 엽니다(체크한 legacy id 목록 전달).
   - 체크한 개념이 1개 이상이면 활성입니다. 비활성은 다른 요청 처리 중(`busy`)이거나 일괄 작업 실행 중(`jobRunning`)일 때뿐입니다. 제외(is_on=0) 개념은 목록에서 체크할 수 없습니다.
2. **ChapterDecisionDialog**
   - 열릴 때 `GET /api/l2o/units`로 단원 목록을 받습니다.
   - 본문 상단: 과목 버튼 10개(`SUBJECT_ORDER`: 중1, 중2, 중3, 공통 수학1, 공통 수학2, 대수, 미적분Ⅰ, 확률과 통계, 미적분Ⅱ, 기하). `L3-STUDY-*` 단원은 2022 과목이 아니므로 보이지 않습니다.
   - 과목을 누르면 그 아래에 그 과목 단원이 toggle chip으로 나열됩니다. 중학교 과목은 영역 이름을 작은 제목으로 두고 영역별로 칩을 묶습니다. 칩은 하나만 켜집니다(다른 과목으로 바꿔도 이미 고른 단원은 유지되고, 상단에 "선택한 단원: 경로"로 보입니다).
   - 요약 줄: `개념 n개 · 묶음에서 떼어 냄 m개 · 단원이 바뀜 k개` (그룹 없는 개념이 있으면 ` · 새 그룹 j개`). m·k는 화면의 RowVM으로 계산합니다(그룹별 체크 수 < `group.memberCount` 이면 떼어 냄, `result.finalUnitId`가 있고 고른 단원과 다르면 바뀜).
   - 사유 입력(선택, 500자 이하).
   - '확인': 단원을 고르기 전에는 비활성. 누르면 `POST /api/l2o/bind`. 처리 중 버튼 잠금.
   - 결과: 전부 성공이면 닫고 목록 새로고침·선택 해제·상단 알림 `n개 개념을 <단원 경로>에 연결했습니다`. 일부 실패면 닫지 않고 실패한 개념 id와 이유를 보여 주며, 성공한 것은 선택에서 뺍니다.
3. **`POST /api/l2o/bind` {legacyIds: number[] (1~500), unitId, reason?}** → `bindConcepts`
   - 단원 검증(`listUnits`에 없으면 400).
   - 그룹이 없는 개념(중복제거 뒤에 추가된 is_on=1 개념)은 개념마다 1인 그룹(manual, confirmed)을 만든 뒤 연결합니다(`createSingleGroup`). 제외(is_on=0)면 그 개념만 실패로 돌려줍니다.
   - 체크한 개념을 현재 그룹별로 묶어 그룹마다 순서대로:
     - 그 그룹 멤버를 **전부** 체크했으면: 그룹 그대로 `overrideUnit(groupId, unitId, reason, actor)`.
     - **일부만** 체크했으면: 체크한 멤버들을 새 그룹 하나로 옮깁니다(method `manual`, status `confirmed`, 대표는 기존 `pickRepresentative` 규칙. 체크한 것들끼리는 같은 개념 판정을 유지). 옛 그룹에 `split` 이력, 새 그룹에 `create` 이력, 옛 그룹은 `repickRep`. 이 이동은 `l2oDedupe`의 트랜잭션 헬퍼로 한 트랜잭션에서 합니다.
       - 옛 그룹이 이미 KG에 기록(`migration_result.status = migrated`, `kg_concept_id` 있음)돼 있었으면, **새 그룹을 쓰기 전에** 옛 그룹을 그 `final_unit_id`로 `writeGroupToKg`에 다시 씁니다. 그래야 옛 노드의 `source_id`·`merged_source_ids`가 남은 멤버 기준으로 바뀌고, 새 그룹이 옛 노드를 가져가지 않고 새 노드를 만듭니다.
       - 그다음 새 그룹을 `overrideUnit`.
   - 응답: `{ unitId, results: [{legacyIds, groupId, ok, splitFrom?, kg?, error?}] }`. 그룹 하나가 실패해도 나머지는 계속합니다.
4. **`GET /api/l2o/units`** → `listUnits()`의 `{unitId, path}[]`.

## 테스트
- `unitTree` 순수 함수: 과목 순서, 중학교 영역 묶음, STUDY 제외.
- `bindConcepts`의 그룹 분류(전체 체크/일부 체크) 순수 부분을 떼어 단위 테스트.
- 브라우저 확인: 단독 그룹 2개 + 3인 묶음 중 1개를 체크해 연결 → 이력 창에서 수동 결정·KG 엣지, 남은 2인 묶음의 KG 노드가 그대로인지 확인.

## 구현자에게 맡기는 것
- 칩·버튼 스타일은 UnitDecisionDialog와 같은 톤(어두운 glass, sky 강조).
- 공용 유틸 파일 이름과 응답 필드 세부.
