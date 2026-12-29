/**
 * Platform-agnostic core logic for the compact 3-chunk DefaultPlayScriptDock.
 *
 * Zero DOM / React / Next.js dependencies so this module can be ported verbatim to:
 * - student-web (Next.js / React)
 * - student react-native mobile app (React Native: use `slot.clampLines` as `numberOfLines`)
 * - tutor-web (Next.js / React)
 */

export interface DefaultPlayScriptDTO {
  questionUnitId: number;
  chunkCount: number;
  chunks: string[];
  source: string;
  model: string | null;
  jevIntroSplit: string | null;
  jevBreathRhythm: string | null;
  updatedAt: string | null;
}

export type PlayScriptSlotRole = "prev" | "current" | "next";

export type ChunkContentKind = "text" | "multiline-math" | "image" | "table";

export interface VisibleChunkSlot {
  /** Original 0-based index in `chunks` — use as React `key` to preserve DOM/MathJax nodes. */
  index: number;
  /** Position relative to `activeIndex` (`prev` | `current` | `next`). */
  role: PlayScriptSlotRole;
  /** Original unmodified chunk HTML. */
  rawHtml: string;
  /** Compact display HTML with edge `<br/>` & stray chunk-boundary wrappers cleaned. */
  displayHtml: string;
  /** Content kind driving compact 2-line clamp vs variable auto-height. */
  kind: ChunkContentKind;
  /** `2` for compact text chunks (`line-clamp-2` / RN `numberOfLines={2}`); `null` for unclamped auto-height. */
  clampLines: 2 | null;
  /** True when the chunk is beyond `maxReachedIndex` in step-lock mode. */
  isBlurred: boolean;
}

export const PLAY_SCRIPT_DOCK_CONFIG = {
  /** Maximum lines for plain/inline-text chunk blocks. */
  maxTextLines: 2 as const,
  /** Number of neighbor chunks shown above and below `activeIndex` (1 => prev + current + next = 3). */
  windowRadius: 1 as const,
  /** Breathing gap below the dock when its variable height hits the viewport bottom. */
  viewportBottomGapPx: 12,
  /** Minimum wheel deltaY (px) before stepping a chunk in 3-slot mode. */
  wheelThresholdPx: 24,
  /** Cooldown (ms) between wheel-driven chunk steps to avoid trackpad multi-skip. */
  wheelCooldownMs: 160,
} as const;

const MATH_TOKEN_RE =
  /\$\$[\s\S]+?\$\$|\\\[[\s\S]+?\\\]|\\begin\{([^}]+)\}[\s\S]+?\\end\{\1\}|\\\([\s\S]+?\\\)|\$[^$]+\$|`[^`]+`/g;
const DISPLAY_MATH_RE = /\$\$|\\\[|\\begin\{/;
const MULTILINE_MATH_SYNTAX_RE =
  /\\\\|\{\s*\([^)]*\)\s*,|\\(?:cases|matrix|pmatrix|bmatrix|Bmatrix|vmatrix|Vmatrix|aligned|align\*?|array|gather\*?|split|eqnarray\*?)\b/;
const CHAINED_BACKTICK_MATH_RE = /`[^`]*`\s*`[^`]*`/;
const RELATION_OP_RE = /=|\\le|\\ge|\\leq|\\geq|<=|>=|\bleq\b|\bgeq\b|\blt\b|\bgt\b|->|\\to\b/;
const IMG_TAG_RE = /<img\b/i;
const TABLE_TAG_RE = /<table\b/i;
const INNER_BR_RE = /\s*<br\s*\/?>\s*/gi;

/**
 * Strip leading/trailing `<br/>`, whitespace, and stray/redundant attribute-less `<div>`/`<p>`
 * wrappers created when a solution's outer `<div>...</div>` was split across chunks.
 */
function stripOuterEdges(raw: string): string {
  let s = String(raw ?? "").trim();
  if (!s) return "";

  let prev = "";
  while (s !== prev) {
    prev = s;
    // Trim edge <br/> and whitespace
    s = s
      .replace(/^(?:\s|<br\s*\/?>)+/gi, "")
      .replace(/(?:\s|<br\s*\/?>)+$/gi, "")
      .trim();

    // Trim leading stray closing tags (e.g. "</div>...") and trailing stray opening tags (e.g. "...<div>")
    s = s
      .replace(/^(?:<\/(?:div|p)\s*>\s*)+/gi, "")
      .replace(/(?:\s*<(?:div|p)\s*>)+$/gi, "")
      .trim();

    // Unwrap balanced attribute-less outer <div>...</div> or <p>...</p>
    for (const tag of ["div", "p"] as const) {
      const openRe = new RegExp(`^<${tag}\\s*>`, "i");
      const closeRe = new RegExp(`<\\/${tag}\\s*>$`, "i");
      if (openRe.test(s) && closeRe.test(s)) {
        const inner = s.replace(openRe, "").replace(closeRe, "").trim();
        const openCount = (inner.match(new RegExp(`<${tag}\\b`, "gi")) ?? []).length;
        const closeCount = (inner.match(new RegExp(`<\\/${tag}\\s*>`, "gi")) ?? []).length;
        if (openCount === closeCount) {
          s = inner;
          continue;
        }
      }
      // Leading unmatched plain <div>/<p> with no closing tag anywhere in chunk
      if (openRe.test(s) && !new RegExp(`<\\/${tag}\\s*>`, "i").test(s)) {
        s = s.replace(openRe, "").trim();
      }
      // Trailing unmatched </div>/</p> with no opening tag anywhere in chunk
      if (closeRe.test(s) && !new RegExp(`<${tag}\\b`, "i").test(s)) {
        s = s.replace(closeRe, "").trim();
      }
    }
  }

  return s;
}

/**
 * Classify chunk content so text blocks stay compact (max 2 lines) while
 * multi-line formulas, images, and tables expand naturally to fit their content.
 */
export function classifyChunkContent(rawHtml: string): ChunkContentKind {
  const cleaned = stripOuterEdges(rawHtml);
  if (!cleaned) return "text";

  if (IMG_TAG_RE.test(cleaned)) return "image";
  if (TABLE_TAG_RE.test(cleaned)) return "table";

  const mathTokens = cleaned.match(MATH_TOKEN_RE) ?? [];
  if (mathTokens.length === 0) return "text";

  if (DISPLAY_MATH_RE.test(cleaned)) return "multiline-math";
  if (mathTokens.some((token) => MULTILINE_MATH_SYNTAX_RE.test(token))) {
    return "multiline-math";
  }

  // Chained AsciiMath equations like `a=b``=c``=d` that wrap across lines
  if (CHAINED_BACKTICK_MATH_RE.test(cleaned)) {
    const combinedMath = mathTokens.join("");
    if (combinedMath.length >= 24 || RELATION_OP_RE.test(combinedMath)) {
      return "multiline-math";
    }
  }

  // Multiple <br/>-separated lines where at least 2 lines are predominantly math expressions
  const brLines = cleaned
    .split(/<br\s*\/?>/i)
    .map((line) => line.trim())
    .filter(Boolean);
  if (brLines.length >= 2) {
    const mathHeavyLines = brLines.filter((line) => {
      const lineMath = line.match(MATH_TOKEN_RE) ?? [];
      if (lineMath.length === 0) return false;
      const mathLen = lineMath.join("").length;
      const plainLen = line.replace(/<[^>]+>/g, "").replace(/\s+/g, "").length;
      return plainLen > 0 && mathLen / plainLen >= 0.55;
    });
    if (mathHeavyLines.length >= 2) return "multiline-math";
  }

  // Long or math-dominant expressions that wrap across multiple lines in a fixed-width dock
  const totalMathLen = mathTokens.join("").length;
  const totalPlainLen = cleaned.replace(/<[^>]+>/g, "").replace(/\s+/g, "").length;
  if (totalMathLen >= 45) return "multiline-math";
  if (totalPlainLen >= 25 && totalMathLen / totalPlainLen >= 0.6) {
    return "multiline-math";
  }

  return "text";
}

/**
 * Produce compact display HTML for a chunk:
 * - Removes phantom blank lines from leading/trailing `<br/>` and chunk-boundary `<div>` tags.
 * - For `text` chunks, collapses narrow-column HWP mid-sentence `<br/>` into spaces so
 *   2-line clamping doesn't prematurely cut off normal prose.
 * - For `multiline-math`, `image`, and `table` chunks, preserves internal `<br/>` and structure.
 */
export function normalizeChunkHtml(rawHtml: string, kind?: ChunkContentKind): string {
  const cleaned = stripOuterEdges(rawHtml);
  if (!cleaned) return "";
  const resolvedKind = kind ?? classifyChunkContent(cleaned);
  if (resolvedKind === "text") {
    return cleaned.replace(INNER_BR_RE, " ").replace(/\s{2,}/g, " ").trim();
  }
  return cleaned;
}

/**
 * Clamp and step the active chunk index safely within `[0, total - 1]`.
 */
export function stepPlayScriptIndex(
  currentIndex: number,
  delta: number,
  total: number
): number {
  if (total <= 0) return 0;
  return Math.max(0, Math.min(total - 1, currentIndex + delta));
}

/**
 * Compute completion percentage `[0, 100]` for the thin progress bar.
 */
export function computePlayScriptProgress(activeIndex: number, total: number): number {
  if (total <= 0) return 0;
  const clamped = Math.max(0, Math.min(total - 1, activeIndex));
  return ((clamped + 1) / total) * 100;
}

/**
 * Build the list of chunk slots to render.
 * - Step mode (`showAllMode = false`): returns ONLY the compact 3-chunk window
 *   `[activeIndex - 1, activeIndex, activeIndex + 1]` (clamped to valid indices).
 *   Text chunks receive `clampLines = 2`; multi-line math / image / table receive `clampLines = null`.
 * - Show-all mode (`showAllMode = true`): returns all chunks unblurred and unclamped.
 */
export function getVisibleChunkSlots(
  chunks: readonly string[],
  activeIndex: number,
  maxReachedIndex: number,
  showAllMode: boolean
): VisibleChunkSlot[] {
  const total = chunks.length;
  if (total === 0) return [];

  const safeActive = Math.max(0, Math.min(total - 1, activeIndex));
  const start = showAllMode
    ? 0
    : Math.max(0, safeActive - PLAY_SCRIPT_DOCK_CONFIG.windowRadius);
  const end = showAllMode
    ? total - 1
    : Math.min(total - 1, safeActive + PLAY_SCRIPT_DOCK_CONFIG.windowRadius);

  const slots: VisibleChunkSlot[] = [];
  for (let idx = start; idx <= end; idx++) {
    const rawHtml = chunks[idx] ?? "";
    const kind = classifyChunkContent(rawHtml);
    const displayHtml = normalizeChunkHtml(rawHtml, kind);
    const role: PlayScriptSlotRole =
      idx < safeActive ? "prev" : idx > safeActive ? "next" : "current";

    slots.push({
      index: idx,
      role,
      rawHtml,
      displayHtml,
      kind,
      clampLines: showAllMode
        ? null
        : kind === "text"
          ? PLAY_SCRIPT_DOCK_CONFIG.maxTextLines
          : null,
      isBlurred: !showAllMode && idx > maxReachedIndex,
    });
  }

  return slots;
}
