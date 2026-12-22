# c2w 저작권·라이선스 메모 (D10, 확인 전)

스펙 §17. **아직 확인하지 않은 항목은 "확인 필요"로 둔다. 게시 전에 사용자·법무 판단을 받는다.**

| 항목 | 현재 처리 | 상태 |
|---|---|---|
| 생성 이미지 권리·상업적 이용(Gemini 이미지, OpenAI GPT Image) | 공급자 약관 확인 전 | 확인 필요 |
| SynthID 워터마크 | 제거하지 않는다 | 규칙 |
| 참조 시트·스타일 참조 | 권리가 있는 이미지만. 기존 만화·웹툰 작가 그림을 참조로 넣지 않는다 | 규칙 |
| 개념 본문·색인·딕셔너리·퀴즈·기출 | 원문을 옮기지 않고 새로 쓴다(프롬프트에 명시) | 규칙 |
| 대표 기출문제 | 출처 표기 방식·사용 권리 | 확인 필요 |
| Noto Sans KR | SIL OFL 1.1 — 글꼴 파일을 넣을 때 라이선스 원문을 함께 둔다 | 합성 구현 시 |
| KaTeX | MIT (이미 의존성) | 고지 필요 |
| sharp | Apache-2.0 (합성 래스터화 때 추가 예정) | 추가 시 고지 |

## 편집기 글꼴 파일 (web/assets/c2w/fonts, 카드 #310)

서버 그림(sharp/librsvg, fontconfig)이 편집기에서 고른 글꼴로 그리도록 TTF/OTF 로 바꿔 둔다(원본 woff/woff2 → fontTools 로 변환, family 이름만 편집기 value 로 바꿈). 브라우저는 원본 URL 의 웹폰트를 쓴다. 가평 한석봉체는 student-web `public/fonts` 의 파일을 그대로 `web/public/fonts` 에도 둔다.

| 글꼴 | 파일 | 출처 | 라이선스 |
|---|---|---|---|
| 안동 이육사체(ANDONG264TTF) | ANDONG264TTF.ttf | 눈누 jsDelivr projectnoonnu/2502-1 | 눈누 표기 라이선스 — 상업적 이용 조건 확인 필요 |
| 학교 받아쓰기체(HakgyoansimBadasseugiTTF-L) | HakgyoansimBadasseugiTTF-L.ttf | 눈누 projectnoonnu/2408-5 | 학교안심 글꼴, 눈누 표기 — 확인 필요 |
| 교보 2019(KyoboHand) | KyoboHand.otf | 눈누 projectnoonnu/noonfonts_20-04 | 눈누 표기 — 확인 필요 |
| 독립체(Dokrip) | Dokrip.otf | 눈누 projectnoonnu/noonfonts_twelve | 눈누 표기 — 확인 필요 |
| 조선궁서체(ChosunGs) | ChosunGs.ttf | 눈누 projectnoonnu/noonfonts_20-04 | 눈누 표기 — 확인 필요 |
| 칠판지우개(HakgyoansimChilpanjiugaeTTF-B) | HakgyoansimChilpanjiugaeTTF-B.ttf | 눈누 projectnoonnu/2408-5 | 학교안심 글꼴, 눈누 표기 — 확인 필요 |
| 강원교육모두체(GangwonEdu_OTFBoldA) | GangwonEdu_OTFBoldA.ttf | 눈누 projectnoonnu/noonfonts_2201-2 | 눈누 표기 — 확인 필요 |
| 가평 한석봉체(GapyeongHanseokbong) | GapyeongHanseokbong.ttf | student-web public/fonts | 확인 필요 |
| 나눔손글씨 펜(NanumPenScript) | NanumPenScript.ttf | google/fonts ofl/nanumpenscript | SIL OFL 1.1 |

Noto Sans KR(구글 폰트)은 파일을 두지 않고 서버 시스템 글꼴(Noto CJK)을 쓴다. 사용 조건은 각 글꼴의 눈누 페이지에서 확인한 뒤 게시한다.
