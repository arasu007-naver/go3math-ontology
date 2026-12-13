import { sha256 } from "../e2c/hash.ts";

// §8 단계 5 캐릭터 바이블·스타일 가이드(시리즈 공통, 버전 관리). 순수 데이터·프롬프트·참조 고르기.
// 시트는 사람이 승인해야 렌더(§9)에 참조 이미지로 들어간다.
export const BIBLE_PROMPT_VERSION = "c2w-bible-v1";

export const EXPRESSIONS = ["기본", "놀람", "고민", "기쁨", "당황"] as const;
export const VIEWS = ["front", "side", "three_quarter", "full_body", "expressions"] as const;
export type View = (typeof VIEWS)[number];
export const BACKGROUNDS = ["classroom", "blackboard", "desk", "outdoor"] as const;
export type Background = (typeof BACKGROUNDS)[number];

export type Character = {
  id: string;
  name: string;
  role: string;
  age: string;
  hair: string;
  outfit: string;
  props: string[]; // 좌우 구분 포함("오른손에 …")
  personality: string;
  speech: string;
  expressions: Record<(typeof EXPRESSIONS)[number], string>;
  forbidden: string[];
  referenceImage?: string; // 사람이 그린 전신 참조(web/ 기준 PNG 경로). 있으면 full_body 시트로 그대로 쓰고 나머지 시트의 참조가 된다
};
export type StyleGuide = {
  line: string;
  coloring: string;
  palette: string[];
  backgrounds: Record<Background, string>;
  panelBorder: string;
  forbidden: string[];
};
export type Bible = { characters: Character[]; style: StyleGuide };

// D4 기본안: 학생 2명(질문 seoyeon, 설명 minjun) + 선생님 1명. id 는 스크립트 프롬프트(prompt.ts)와 같다.
// 외모는 사람이 그린 전신 참조(web/assets/c2w/characters/*.png)에 맞춘다. 좌우는 캐릭터 기준.
export const DEFAULT_BIBLE: Bible = {
  characters: [
    {
      id: "seoyeon", name: "서연", role: "질문하는 학생", age: "고등학교 1학년(16세)",
      hair: "어깨에 닿는 갈색 머리, 이마를 덮는 앞머리, 왼쪽 옆으로 작게 묶은 반묶음(보라색 머리끈)",
      outfit: "연보라색 카디건(단추 잠금), 흰 셔츠 깃, 남색 주름치마, 흰 양말, 갈색 로퍼, 양쪽 어깨에 멘 베이지 백팩",
      props: ["왼팔에 끼운 청록색 책", "왼손에 노란 연필"],
      personality: "호기심이 많고 솔직하다. 모르는 것을 바로 묻는다.",
      speech: "짧은 반말, 물음표가 많다. \"그럼 이건 왜 그래?\"",
      expressions: { 기본: "볼이 발그레한 밝은 미소", 놀람: "눈을 크게 뜨고 입을 동그랗게", 고민: "미간을 살짝 찌푸리고 연필 끝을 턱에 댐", 기쁨: "입을 크게 벌리고 활짝 웃음", 당황: "땀방울 하나, 눈썹 처짐" },
      forbidden: ["안경 없음", "보라색 카디건·남색 치마 유지", "화장·액세서리 과장 금지", "선정적 포즈 금지"],
      referenceImage: "assets/c2w/characters/seoyeon.png",
    },
    {
      id: "minjun", name: "민준", role: "설명하는 학생", age: "고등학교 1학년(16세)",
      hair: "짧은 갈색 머리, 이마로 내려온 앞머리, 정수리 쪽 삐친 머리 몇 가닥",
      outfit: "청록색 니트 스웨터, 흰 셔츠 깃, 남색 바지, 남색·흰색 운동화, 왼쪽 어깨에서 오른쪽 허리로 맨 베이지 크로스백",
      props: ["왼팔에 끼운 노란색·빨간색 책 두 권"],
      personality: "차분하고 꼼꼼하다. 예를 들어 설명하는 것을 좋아한다.",
      speech: "친절한 반말. \"예를 들어 볼게.\"",
      expressions: { 기본: "볼이 발그레한 온화한 미소", 놀람: "눈이 커지고 눈썹이 올라감", 고민: "오른손으로 뒷머리를 긁음", 기쁨: "엄지를 세우며 활짝 웃음", 당황: "볼을 긁으며 어색한 웃음" },
      forbidden: ["안경을 씌우지 말 것", "청록색 스웨터 유지", "폭력·조롱 표현 금지"],
      referenceImage: "assets/c2w/characters/minjun.png",
    },
    {
      id: "teacher", name: "한 선생님", role: "수학 선생님", age: "40대 남성",
      hair: "풍성한 갈색 곱슬머리, 짙은 갈색 눈썹, 덥수룩한 갈색 콧수염",
      outfit: "갈색 트위드 재킷, 크림색 셔츠, 알록달록한 물방울 나비넥타이, 올리브색 바지, 갈색 가죽 구두, 둥근 검은 뿔테 안경",
      props: ["오른손에 나무 지시봉", "왼손에 펼친 갈색 책"],
      personality: "따뜻하지만 정확하다. 학생 스스로 답을 찾게 한다.",
      speech: "존댓말과 반말을 섞은 다정한 말투. \"좋은 질문이야.\"",
      expressions: { 기본: "콧수염 아래 입을 벌린 다정한 미소", 놀람: "안경 너머 눈썹을 크게 올림", 고민: "턱에 손을 댐", 기쁨: "고개를 끄덕이며 웃음", 당황: "눈을 깜빡이며 웃음" },
      forbidden: ["안경·콧수염·나비넥타이 유지", "학생을 꾸짖는 장면 금지", "책·칠판에 글자 금지"],
      referenceImage: "assets/c2w/characters/teacher.png",
    },
  ],
  style: {
    line: "손그림 느낌의 따뜻한 학습 만화 일러스트, 짙은 갈색 외곽선, 얇은 내부 선",
    coloring: "부드러운 셀 채색에 옅은 종이 질감, 볼의 홍조, 크림색 바탕의 따뜻한 조명",
    palette: ["크림 #F6EEDC", "갈색 #7A4E2D", "연보라 #A98BCB", "청록 #2F7F9C", "남색 #2E3A5C", "올리브 #6E6B45"],
    backgrounds: {
      classroom: "밝은 고등학교 교실, 창가 오른쪽, 나무 책상 줄, 뒤쪽 게시판(글자 없음)",
      blackboard: "교실 앞 짙은 초록 칠판, 분필 받침, 칠판은 비어 있음(수식은 합성으로 넣음)",
      desk: "책상 위 클로즈업, 노트·연필·지우개, 노트 면은 비어 있음",
      outdoor: "학교 운동장 옆 벤치, 큰 나무, 맑은 하늘",
    },
    panelBorder: "테두리는 합성 단계에서 넣으므로 그림에 테두리를 그리지 않음",
    forbidden: ["글자·숫자·수식·말풍선 그리지 않음", "기존 만화·웹툰 작가 화풍 모사 금지", "실존 인물·상표 금지", "폭력·선정성 금지"],
  },
};

// 사람이 고친 JSON(--bible-file)도 같은 규칙으로 확인한다
export function validateBible(b: unknown): string[] {
  const e: string[] = [];
  const x = b as Bible;
  if (!x || typeof x !== "object" || !Array.isArray(x.characters) || !x.style) return ["bible 은 { characters: [], style: {} } 형식입니다."];
  if (x.characters.length < 1 || x.characters.length > 6) e.push("캐릭터는 1~6명입니다.");
  const ids = new Set<string>();
  for (const [i, c] of x.characters.entries()) {
    const at = `characters[${i}]`;
    if (!/^[a-z][a-z0-9_]*$/.test(c?.id ?? "")) e.push(`${at}.id 는 영문 소문자·숫자·_ 입니다.`);
    if (ids.has(c.id)) e.push(`${at}.id 가 겹칩니다: ${c.id}`);
    ids.add(c.id);
    for (const k of ["name", "role", "age", "hair", "outfit", "personality", "speech"] as const) if (typeof c[k] !== "string" || !c[k].trim()) e.push(`${at}.${k} 가 비었습니다.`);
    if (!Array.isArray(c.props) || !Array.isArray(c.forbidden)) e.push(`${at}.props·forbidden 은 배열입니다.`);
    for (const ex of EXPRESSIONS) if (!c.expressions?.[ex]?.trim()) e.push(`${at}.expressions.${ex} 가 비었습니다.`);
    if (c.referenceImage !== undefined && !(typeof c.referenceImage === "string" && /^[\w./-]+\.png$/.test(c.referenceImage) && !c.referenceImage.split("/").includes(".."))) e.push(`${at}.referenceImage 는 web/ 기준 .png 경로입니다.`);
  }
  for (const k of ["line", "coloring", "panelBorder"] as const) if (typeof x.style[k] !== "string" || !x.style[k].trim()) e.push(`style.${k} 가 비었습니다.`);
  for (const bg of BACKGROUNDS) if (!x.style.backgrounds?.[bg]?.trim()) e.push(`style.backgrounds.${bg} 가 비었습니다.`);
  return e;
}

export const bibleContentHash = (b: Bible) => sha256(JSON.stringify(b) + BIBLE_PROMPT_VERSION);

// 렌더 프롬프트 앞에 붙는 스타일 가이드(§9.1)
export function styleText(b: Bible): string {
  const s = b.style;
  return [`[화풍] ${s.line}. ${s.coloring}. 팔레트: ${s.palette.join(", ")}. ${s.panelBorder}.`, `[금지] ${s.forbidden.join(", ")}.`].join("\n");
}

export function characterText(c: Character): string {
  return `${c.name}(${c.id}, ${c.role}, ${c.age}): 머리 ${c.hair}. 옷 ${c.outfit}. 소품 ${c.props.join(", ")}. 금지 ${c.forbidden.join(", ")}.`;
}

// 패널에 나오는 캐릭터 설명(좌우 소품 포함). 바이블에 없는 id 는 건너뛴다.
export function castText(b: Bible, ids: string[]): string {
  const cs = ids.map((id) => b.characters.find((c) => c.id === id)).filter((c): c is Character => !!c);
  return cs.length ? `[등장 인물 — 참조 시트와 같게, 좌우 소품 위치 유지]\n${cs.map(characterText).join("\n")}` : "";
}

const VIEW_TEXT: Record<View, string> = {
  front: "정면 상반신, 무표정에 가까운 기본 표정, 차렷 자세",
  side: "왼쪽을 보는 완전 측면 전신",
  three_quarter: "3/4 각도 상반신",
  full_body: "정면 전신, 신발까지 보이게, 소품을 든 손 위치가 분명하게",
  expressions: `얼굴만 5칸 격자(가로 5): ${EXPRESSIONS.join(" · ")} 순서`,
};

export type SheetSpec = {
  key: string; // seoyeon:front, bg:classroom
  kind: "character_sheet" | "style_ref";
  characterId: string | null;
  view: View | Background;
  aspect: string;
  prompt: string;
  dependsOn: string | null; // 이 시트를 그릴 때 참조로 넣을 시트(같은 인물의 정면, 사람이 준 전신이 있으면 그 전신)
  provided?: string; // 모델로 그리지 않고 이 파일(referenceImage)을 시트로 쓴다
};

// 캐릭터마다 정면·측면·3/4·전신·표정 시트, 배경마다 스타일 참조 1장.
// referenceImage 가 있는 인물은 전신 시트가 그 그림이고(맨 앞), 나머지 시트는 그 전신을 참조로 그린다.
export function sheetSpecs(b: Bible): SheetSpec[] {
  const specs: SheetSpec[] = [];
  const style = styleText(b);
  for (const c of b.characters) {
    const anchor: View = c.referenceImage ? "full_body" : "front";
    const views = [anchor, ...VIEWS.filter((v) => v !== anchor)];
    for (const v of views) {
      const expr = v === "expressions" ? `\n표정: ${EXPRESSIONS.map((e) => `${e}=${c.expressions[e]}`).join("; ")}` : "";
      const follow = v === anchor ? "" : `\n첨부한 ${c.referenceImage ? "전신 참조 그림" : "정면 시트"}과 같은 인물·같은 옷·같은 소품 위치·같은 화풍으로 그릴 것.`;
      specs.push({
        key: `${c.id}:${v}`, kind: "character_sheet", characterId: c.id, view: v,
        aspect: v === "expressions" ? "4:1" : v === "full_body" || v === "side" ? "2:3" : "1:1",
        prompt: `${style}\n캐릭터 참조 시트. 흰 배경, 그림자 없음, 한 인물만.\n${characterText(c)}\n성격: ${c.personality}\n구도: ${VIEW_TEXT[v]}${expr}${follow}`,
        dependsOn: v === anchor ? null : `${c.id}:${anchor}`,
        ...(v === anchor && c.referenceImage ? { provided: c.referenceImage } : {}),
      });
    }
  }
  for (const bg of BACKGROUNDS) {
    specs.push({ key: `bg:${bg}`, kind: "style_ref", characterId: null, view: bg, aspect: "16:9", prompt: `${style}\n배경 스타일 참조. 인물 없음.\n${b.style.backgrounds[bg]}`, dependsOn: null });
  }
  return specs;
}

// 시트 해시: 같은 프롬프트·모델·참조면 다시 그리지 않는다. --regen 은 salt 로 새로 그린다.
export const sheetHash = (spec: SheetSpec, model: string, refSha: string[], salt = "") =>
  sha256(JSON.stringify([spec.key, spec.prompt, spec.aspect, model, refSha, BIBLE_PROMPT_VERSION, salt]));

// 패널 배경 문장 → 배경 참조
export function backgroundOf(text: string): Background | null {
  if (/칠판|blackboard|chalk/i.test(text)) return "blackboard";
  if (/책상|노트|desk|공책/i.test(text)) return "desk";
  if (/운동장|야외|벤치|공원|outdoor|하늘/i.test(text)) return "outdoor";
  if (/교실|classroom/i.test(text)) return "classroom";
  return null;
}

export type SheetImage = { key: string; characterId: string | null; view: string; mimeType: string; data: Uint8Array; sha256: string };

// 패널 참조(§9.2: 캐릭터 일관성용 최대 4장). 등장 인물마다 전신 → 정면 → 3/4 → 표정 순으로 돌아가며, 남으면 배경.
const VIEW_ORDER: View[] = ["full_body", "front", "three_quarter", "expressions", "side"];
export function pickReferences(sheets: SheetImage[], characterIds: string[], background: string, max = 4): SheetImage[] {
  const out: SheetImage[] = [];
  const ids = [...new Set(characterIds)].filter((id) => sheets.some((s) => s.characterId === id));
  for (const v of VIEW_ORDER) {
    for (const id of ids) {
      if (out.length >= max) return out;
      const s = sheets.find((x) => x.characterId === id && x.view === v);
      if (s) out.push(s);
    }
    if (out.length >= ids.length * 2) break; // 인물당 2장이면 충분, 남는 자리는 배경
  }
  const bg = backgroundOf(background);
  const bgSheet = bg ? sheets.find((s) => s.key === `bg:${bg}`) : null;
  if (bgSheet && out.length < max) out.push(bgSheet);
  return out.slice(0, max);
}
