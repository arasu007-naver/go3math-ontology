import type { MsUnit } from "./msUnits.ts";
import type { BeatSpec } from "./beats.ts";
// c2w(concept2webtoon) 공용 타입. 스펙: concept2webtoon.md v1.0, docs/c2w-schema.md
import type { Usage } from "../p2c/types.ts";
export type { Usage };

// §4 개념 묶음
export interface IndexBundle {
  indexId: number;
  term: string;
  bookStem: string;
  isPrimary: boolean;
  indexDefinition?: string;
  formula?: string;
  dictionary?: { definition: string; geometricMeaning?: string; theorems: unknown[]; misconceptions: string[]; examples: unknown[] };
  flashcards: { front: string; back: string; hint?: string }[]; // 최대 3
  quizzes: { question: string; answer: string; hints: string[] }[]; // 최대 3
}

export interface RepresentativeProblem {
  problemId: number;
  meta: object;
  problem: string;
  solution: string;
  role: "primary" | "secondary";
}

export interface ConceptBundle {
  conceptId: number;
  title: string;
  statement: string; // HTML 제거, 수식 backtick 유지
  conceptType?: string;
  mathField?: string;
  difficulty?: number;
  unit: { unitId: string; subject: string; unitName: string; orderKey: number[] };
  achievements: string[];
  prerequisites: { conceptId: number; title: string; statement: string }[]; // 최대 3
  nextConcepts: { conceptId: number; title: string }[]; // 최대 2
  indexBundles: IndexBundle[]; // 최대 5, is_primary 먼저
  representativeProblem?: RepresentativeProblem;
  exampleSource: "problem" | "dictionary" | "none"; // 대표 문제가 없으면 딕셔너리 예시(T3)
  sources: string[];
  flags: BundleFlag[];
  truncated: boolean;
  inputHash: string;
}
export type BundleFlag = "no_index_bundle" | "no_problem" | "truncated" | "formula_unconverted";

// §5 교육 개요
export const BEATS = ["hook", "intuition", "definition", "example", "misconception", "summary_quiz"] as const; // default 템플릿
export const STEP_BEATS = ["situation", "overview", "step", "recap"] as const; // 순서 템플릿
export const LIST_BEATS = ["overview", "item", "recap"] as const; // 열거 템플릿
export const ALL_BEATS = [...BEATS, "situation", "overview", "step", "item", "recap"] as const;
export type BeatKind = (typeof ALL_BEATS)[number];
export interface Beat {
  kind: BeatKind;
  index?: number; // 순서·열거: 단계·항목 번호(1부터)
  title?: string; // 순서·열거: 단계·항목 이름
  summary?: string;
  visual?: string;
  formulas?: string[];
  problem?: string;
  steps?: string[];
  wrong?: string;
  right?: string;
  items?: { q: string; a: string }[];
  sources: string[];
}
export interface Outline {
  learningGoals: string[];
  beats: Beat[];
  prereqRecap: string[];
  episodeCount: number;
}

// §6 스크립트·스토리보드
export const SHOTS = ["wide", "medium", "close", "diagram"] as const;
export const BUBBLE_KINDS = ["speech", "thought", "shout", "narration"] as const;
export type BubbleKind = (typeof BUBBLE_KINDS)[number];
export interface Area {
  for: "bubble" | "formula" | "narration";
  x: number;
  y: number;
  w: number;
  h: number;
}
export interface Panel {
  id: string;
  beat: BeatKind;
  index?: number; // 순서·열거: 이 패널이 다루는 단계·항목 번호
  shot: (typeof SHOTS)[number];
  scene: string;
  characters: { id: string; expression: string; pose?: string; position?: string }[];
  background: string;
  imagePrompt: string;
  reservedAreas: Area[];
  bubbles: { speaker: string; text: string; kind: BubbleKind }[];
  narration: string | null;
  formulas: { latex: string; anchor?: string; x: number; y: number }[];
  altText: string;
  aspect: string;
  quizRole?: "question" | "answer";
  // 판서 패널: 패널 전체가 칠판(코드로 그림, 이미지 모델 안 씀). text = 칠판에 쓸 줄($…$ 수식 가능), image = 원고 이미지 번호(1부터)
  board?: { kind: "text" | "image"; lines?: string[]; image?: number; caption?: string };
}
export interface Storyboard {
  conceptId: number;
  title: string;
  episodes: { no: number; panels: Panel[] }[];
}

// §7 검증
export const ISSUE_TYPES = ["math_error", "off_concept", "missing_condition", "wrong_example", "curriculum_mismatch", "language", "code_check"] as const;
export interface Issue {
  panelId: string | null;
  severity: "error" | "warning";
  type: (typeof ISSUE_TYPES)[number];
  detail: string;
  suggestion?: string;
}
export interface Verification {
  verdict: "pass" | "fix" | "reject";
  issues: Issue[];
}

// §12.1 상태
export const STATUSES = [
  "pending", "bundled", "outlined", "scripted", "verify_failed", "script_review", "script_approved", "rendered", "composed",
  "qa_review", "approved", "published", "rejected", "error", "skipped_no_content", "paused",
] as const;
export type Status = (typeof STATUSES)[number];
// 사람 게이트 이후 상태: 재실행(script 명령)이 되돌리지 않는다
export const AFTER_SCRIPT_GATE: Status[] = ["script_approved", "rendered", "composed", "qa_review", "approved", "published"];

export type ReviewReason =
  | "no_index_bundle" | "no_problem" | "truncated" | "formula_unconverted" | "outline_invalid" | "script_invalid"
  | "verify_error" | "model_failed" | "human_review" | "text_in_image" | "image_failed" | "bubble_overflow" | "bubble_overlap" | "budget";

// 텍스트 모델 어댑터(작성·검증 공통)
export type Role = "writer" | "verifier";
export type Stage = "outline" | "script" | "verify" | "revise" | "image" | "qa_vision";
export interface TextRequest {
  stage: Stage;
  system: string;
  user: string;
  schema: Record<string, unknown>; // JSON Schema
  promptVersion: string;
  beatSpec?: BeatSpec; // 원고 템플릿의 beat 구성(모킹 어댑터가 따른다). 실제 모델 어댑터는 쓰지 않는다
  units?: MsUnit[]; // 원고 대사 그대로 쓰기의 단위(모킹 어댑터가 단위 번호 스토리보드를 만든다)
}
export interface TextOutput {
  json: unknown | null;
  raw: unknown;
  model: string;
  latencyMs: number;
  usage?: Usage;
  error?: string; // not_configured | invalid_json | schema:* | HTTP …
  attempt?: number;
}
export interface TextModel {
  provider: "gemini" | "claude" | "mock";
  model: string;
  generate(req: TextRequest, validate: (j: unknown) => string | null, signal?: AbortSignal): Promise<TextOutput>;
}

// 이미지 어댑터(§9). 승인 전에는 호출하지 않는다.
export interface ImageRequest {
  panelId: string;
  prompt: string;
  aspect: string;
  referenceHashes: string[];
  references?: { mimeType: string; data: Uint8Array }[]; // 캐릭터 참조 시트(최대 4장)
}
export interface ImageOutput {
  png: Uint8Array | null;
  model: string;
  latencyMs: number;
  usage?: Usage;
  error?: string; // not_configured | safety_block | HTTP …
}
export interface ImageModel {
  provider: "gemini" | "openai" | "mock";
  model: string;
  generate(req: ImageRequest, signal?: AbortSignal): Promise<ImageOutput>;
}
// §9·§13 이미지 안 글자 검출(비전 모델). hasText 면 재생성, error 면 그림은 두고 사람 확인으로 넘긴다.
export const TEXT_KINDS = ["letters", "digits", "math", "speech_bubble", "watermark", "sign", "other"] as const;
export type TextDetection = {
  hasText: boolean;
  confidence: number; // 0~1
  items: { text: string; kind: (typeof TEXT_KINDS)[number] }[];
  provider: string;
  model: string;
  latencyMs: number;
  usage?: Usage;
  error?: string;
};
export interface TextDetector {
  provider: "gemini" | "mock";
  model: string;
  promptVersion: string;
  detect(png: Uint8Array): Promise<TextDetection>;
}
