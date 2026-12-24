export type ComicKind = "story" | "concept";

export const COMIC_KIND_LABELS: Record<ComicKind, string> = { story: "Story/Episode", concept: "개념" };

const imageScan = (ext: string): string =>
  ext === "pdf"
    ? `   - 먼저 PDF에 포함된 모든 이미지(그림·도형·그래프·사진)를 쪽 순서대로 전수 파악하라.
   - 각 이미지마다 반드시 독립된 1개 패널(\`유형: 이미지 전용\`)을 할당하라.
   - 모든 \`이미지 전용\` 패널의 \`Image Source\`에는 원본 위치를 \`PDF p.<쪽번호> 그림 <순번>\` 형태로 적고, 캡션이 있으면 캡션도 함께 적어라.
   - 콘티 맨 마지막에 \`[원문 이미지 ↔ 패널 대조표]\`를 출력하여 누락된 이미지가 0개임을 검증하라. 대조표의 "원본 이미지 소스" 열에도 같은 표기(\`PDF p.<쪽번호> 그림 <순번>\`)를 사용하라.`
    : `   - 먼저 원문에 포함된 모든 이미지 태그(\`![...](...)\` 또는 \`<img ...>\`)와 \`[DEDICATED_IMAGE_PANEL]\` 블록을 등장 순서대로 전수 파악하라.
   - 각 이미지마다 반드시 독립된 1개 패널(\`유형: 이미지 전용\`)을 할당하라. 한 패널에는 이미지 1개만 넣고, 한 이미지를 여러 패널로 나누거나 여러 이미지를 한 패널에 합치지 마라.
   - \`이미지 전용\` 패널에는 원본 이미지를 그대로 넣어라. 다시 그리기, 재해석, 스타일 변환, 다른 도형으로 바꾸기, 라벨·글자 수정, 잘라내기를 하지 마라. 패널 프레임(테두리, 칸 모양과 크기)은 자유롭게 정해도 되지만 이미지 내용은 바꾸지 마라.
   - 모든 \`이미지 전용\` 패널에는 **원본의 이미지 소스를 변형 없이 그대로** 표시하라:
     - Markdown 이미지(\`![alt](경로/URL)\`)는 원문 마크다운 문법 그대로 삽입
     - HTML 이미지(\`<img src="...">\`)는 \`![alt](src경로)\` 형태와 원본 \`src\` 경로를 그대로 명시
   - 콘티 맨 마지막에 \`[원문 이미지 ↔ 패널 대조표]\`를 출력하여 누락된 이미지가 0개임을 검증하라.`;

const imageSourceLine = (ext: string): string =>
  ext === "pdf" ? "PDF p.<쪽번호> 그림 <순번> (캡션이 있으면 함께)" : "![원본 alt 또는 캡션](원본_이미지_경로_또는_URL)";

const imageVisualLine = (kind: "story" | "concept", ext: string): string =>
  ext === "pdf"
    ? kind === "story"
      ? "(원본 이미지를 기반으로 단독 클로즈업 컷에 그려야 할 도형·지도·유물과 정확한 라벨 묘사)"
      : "(인물 비중을 줄이고, 원본 그래프·도형·다이어그램을 단독 클로즈업으로 선명하게 배치한 구도와 축·점·라벨·수식 묘사)"
    : "(Image Source의 원본 이미지를 변형 없이 그대로 패널에 배치. 다시 그리지 말 것. 프레임은 자유)";

const tableHeader = (ext: string): string =>
  ext === "pdf"
    ? "| 순번 | 원본 이미지 소스 (PDF p.쪽번호 그림 순번) | 배정 위치 | 비고 |\n|---|---|---|---|"
    : "| 순번 | 원본 이미지 소스 (경로/URL) | 배정 위치 | 비고 |\n|---|---|---|---|";

export const episodePrompt = (mdfile: string, ext = "md"): string => `너는 역사·과학 교양 만화 스토리보드 작가다. 대상 소스(예: \`${mdfile}.${ext}\`)의 내용을 요약하거나 생략하지 말고, 전체 서사와 일화, 그리고 원문에 포함된 모든 이미지를 충실히 반영한 만화 콘티를 작성하라.

[필수 규칙]
1. 누락 금지: 원문의 모든 소제목(단락), 등장인물, 시대·지역 배경, 핵심 일화, 주요 인용구/명언, 수학적 발견과 그 역사적 의의를 빠짐없이 순서대로 반영하라.
2. 서사 분량 확보: 사건을 급하게 건너뛰지 말고, 각 인물이나 에피소드마다 [배경 → 사건/질문 → 발견·해결 → 의의]가 드러나도록 최소 3~4개 이상의 패널을 배정하라.
3. 원문 이미지 1:1 전용 패널 (원본 이미지 소스 필수 표시):
${imageScan(ext)}
4. 수식·기호 표기 (Comic 깨짐 방지):
   - LaTeX 문법(\`\\(...\\)\`, \`\\overline\`, \`\\mathrm\`, \`\\frac\` 등)은 절대 사용하지 마라.
   - \`선분 AD\`, \`각 XOY\`, \`x³ = 2a³\`, \`πr\`, \`1/2\`처럼 이미지 생성 모델이 그대로 그릴 수 있는 일반 텍스트와 유니코드 기호로만 표기하라.
5. 시대 고증 및 인물 일관성:
   - 원문의 시대적 배경(복장, 건축, 파피루스·모래판 작도 등)을 살리고, 동일 인물의 외형(수염, 머리, 복장)을 전 패널에서 일관되게 유지하라.
   - 불필요한 현대 선생님/학생 캐릭터를 넣지 말고, 역사적 인물들의 대사와 간결한 나레이션 박스로 전개하라.

[출력 형식]
# ${mdfile}-콘티

## Page N (에피소드/소제목명)
- **Panel 1 (유형: 서사)**
  - **Visual:** (시대 배경, 구도, 인물 표정/동작)
  - **Narration:** (연도·장소·역사적 맥락 박스, 필요 시)
  - **Dialogue:** (인물 대사, 없으면 생략)

- **Panel 2 (유형: 이미지 전용)**
  - **Image Source:** ${imageSourceLine(ext)}
  - **Visual:** ${imageVisualLine("story", ext)}
  - **Narration:** (이미지 설명 캡션)

---
## 원문 이미지 ↔ 패널 대조표
${tableHeader(ext)}

[저장 지시]
- 콘티 작성을 완료한 뒤, 결과 전체를 \`${mdfile}-콘티.md\` 파일로 저장하라. (예: \`${mdfile}.${ext}\` → \`${mdfile}-콘티.md\`)
- 만약 현재 환경에서 직접 파일 저장이 불가능하다면, 바로 저장할 수 있도록 파일명(\`${mdfile}-콘티.md\`)을 상단에 명시하고 전체 내용을 단일 Markdown 코드 블록으로 출력하라.`;

export const conceptPrompt = (mdfile: string, ext = "md"): string => `너는 수학 교육용 만화 스토리보드 작가다. 대상 소스(예: \`${mdfile}.${ext}\`)의 내용을 요약하거나 생략하지 말고, 모든 개념·수식·예제·이미지를 충실히 반영한 만화 콘티를 작성하라.

[필수 규칙]
1. 누락 금지: 원문의 모든 소제목(H2/H3), 핵심 정의, 정리, 공식, 성질, 조건, 유도 과정, 예제와 풀이, 주의사항(오개념)을 빠짐없이 순서대로 반영하라.
2. 분량 확보: 내용을 억지로 압축하지 말고, 개념 하나당 최소 2~3개 이상의 패널을 배정해 단계적으로 충분히 설명하라.
3. 수식 100% 보존 (생략·변형 금지 + 깨짐 방지):
   - 원문에 등장하는 모든 수식, 변수, 범위 조건(예: a > 0, n ≥ 2), 중간 풀이 단계를 단 하나도 생략하거나 임의로 바꾸지 말고 그대로 보존하라.
   - 단, Comic 이미지 생성 시 글자가 깨지지 않도록 LaTeX 백슬래시 문법(\`\\(...\\)\`, \`\\overline\`, \`\\mathrm\`, \`\\frac\` 등)은 사용하지 말고, 수학적 의미가 완전히 동일한 일반 표기·유니코드 기호(\`x²\`, \`f'(a)\`, \`√2\`, \`πr\`, \`a/b\`, \`≤\`, \`≠\`, \`선분 AB\`, \`각 XOY\`)로 정확히 표기하라.
4. 원문 이미지 1:1 전용 패널 (원본 이미지 소스 필수 표시):
${imageScan(ext)}
5. 캐릭터 고정: [선생님: 안경 쓴 친절한 수학 강사, 남색 가디건 / 학생: 호기심 많은 고등학생, 노란 후드티] 외형을 전 패널에서 일관되게 유지하라.
6. 만화다운 글씨체·말풍선·연출 (사무적 톤 탈피):
   - 글씨체(타이포그래피): 딱딱한 사무용 고딕·명조 교과서체를 피하고, 친근한 웹툰 손글씨·만화체(예: 강원교육모두체, 교보 손글씨, 나눔손글씨 펜 스타일; 핵심 강조·감탄사는 굵은 만화체)로 표기·연출하라.
   - 말풍선 다양화: 단순한 둥근 모서리 사각형 말풍선만 반복하지 마라. 장면의 감정과 발화 성격에 맞춰 아래 말풍선 유형을 반드시 구분해 지정하라:
     - \`[일반]\`: 부드러운 타원 곡선 말풍선 + 곡선 꼬리 (평소 대화·설명)
     - \`[생각]\`: 몽글몽글한 구름 모양 말풍선 + 동그란 꼬리 방울 (학생의 궁금증·속마음·추론)
     - \`[외침]\`: 뾰족한 폭발형(스파이크) 말풍선 (핵심 발견, "아하!", 흔한 실수·함정 경고!)
     - \`[나레이션]\`: 따뜻한 메모지·포스트잇 스타일 박스 (장면 전환·핵심 정리)
   - 만화다운 대사 호흡: 교과서 문어체를 그대로 길게 읊지 말고, 1~2문장씩 치고받는 구어체·표정 변화·감탄사·의성어/의태어를 살려 만화로 읽는 재미를 높여라(단, 규칙 1·3의 개념·수식·조건은 100% 보존).

[출력 형식]
# ${mdfile}-콘티

## Page N (개념/소제목명)
- **Panel 1 (유형: 설명)**
  - **Visual:** (구도, 인물 표정/동작, 손글씨 느낌의 칠판·노트 판서, 만화 효과선·감정 기호)
  - **Formula:** (이 패널에 반드시 정확히 표시되어야 할 핵심 수식·조건, 없으면 생략)
  - **Dialogue / Caption:** (말풍선 유형 태그 \`[일반]\`, \`[생각]\`, \`[외침]\`, \`[나레이션]\`을 붙여 대사 및 나레이션 작성)

- **Panel 2 (유형: 이미지 전용)**
  - **Image Source:** ${imageSourceLine(ext)}
  - **Visual:** ${imageVisualLine("concept", ext)}
  - **Formula:** (도형/그래프 위에 표기할 수식·좌표·라벨, 없으면 생략)
  - **Caption:** (이미지 핵심 수학 포인트 설명)

---
## 원문 이미지 ↔ 패널 대조표
${tableHeader(ext)}

[저장 지시]
- 콘티 작성을 완료한 뒤, 결과 전체를 \`${mdfile}-콘티.md\` 파일로 저장하라. (예: \`${mdfile}.${ext}\` → \`${mdfile}-콘티.md\`)
- 만약 현재 환경에서 직접 파일 저장이 불가능하다면, 바로 저장할 수 있도록 파일명(\`${mdfile}-콘티.md\`)을 상단에 명시하고 전체 내용을 단일 Markdown 코드 블록으로 출력하라.`;

export function normalizeMdFileName(input: string): string {
  let name = input.trim().replace(/[/\\:*?"<>|]/g, "_");
  if (!/\.md$/i.test(name)) name += ".md";
  const stem = name.replace(/\.md$/i, "");
  return stem.trim() === "" ? "" : name;
}

export function fileStem(fileName: string): string {
  const i = fileName.lastIndexOf(".");
  return i > 0 ? fileName.slice(0, i) : fileName;
}

export function buildComicPrompt(kind: ComicKind, fileName: string): string {
  const stem = fileStem(normalizeMdFileName(fileName));
  return kind === "story" ? episodePrompt(stem) : conceptPrompt(stem);
}

export function defaultMdFileName(sourceFileName: string, from: number, to: number): string {
  return `${fileStem(sourceFileName) || "document"}_L${from}-L${to}.md`;
}

export function normalizePdfFileName(input: string): string {
  let name = input.trim().replace(/[/\\:*?"<>|]/g, "_");
  name = name.replace(/\.md$/i, "");
  if (!/\.pdf$/i.test(name)) name += ".pdf";
  const stem = name.replace(/\.pdf$/i, "");
  return stem.trim() === "" ? "" : name;
}

export function normalizeHtmlFileName(input: string): string {
  let name = input.trim().replace(/[/\\:*?"<>|]/g, "_");
  if (!/\.html$/i.test(name)) name += ".html";
  const stem = name.replace(/\.html$/i, "");
  return stem.trim() === "" ? "" : name;
}
