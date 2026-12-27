// Pure, zero-dependency utilities for Index-Only math solution chunking:
// 1) Atomic lossless tokenizer (HTML + LaTeX/MathJax + AsciiMath backtick `...` safe)
// 2) Index-Only prompt & JSON schema builder (intro/result separation + math logic + spoken breath)
// 3) Lossless reconstruction + deterministic fallback chunker
// 4) Strict code-based validator (lossless exactness, broken math, torn HTML, soft warnings)

export const INTRO_ENDINGS_RE =
  /(?:하면|이므로|놓으면|대입하면|정리하면|미분하면|적분하면|치환하면|전개하면|연립하면|비교하면|적용하면|구하면|의하여|따르면|으로부터|일\s*때)[,:]?$/;

const INTRO_SPLIT_RE =
  /(?:하면|이므로|놓으면|대입하면|정리하면|미분하면|적분하면|치환하면|전개하면|연립하면|비교하면|적용하면|구하면|의하여|따르면|으로부터|일\s*때)[,:]?(?=\s|$)|:(?=\s|$)/g;

const CASE_PREFIX_RE =
  /(?:^|\s)(?=\((?:i{1,3}|iv|v|1|2|3|4|5)\)|[①②③④⑤]|\[경우\s*\d+\]|따라서[\s,]|그러므로[\s,]|한편[\s,]|이때[\s,]|이\s*때[\s,])/g;

const BLOCK_END_TAG_RE = /^<(?:br\s*\/?>|\/(?:div|p|li|blockquote|h[1-6])>)/i;
const IMG_TAG_RE = /^<img\b[^>]*>/i;
const TABLE_OPEN_RE = /^<table\b[^>]*>/i;

const LONELY_CONNECTORS = new Set([
  "따라서",
  "그러므로",
  "한편",
  "이때",
  "이 때",
  "그런데",
  "즉",
  "또한",
  "그러면",
  "여기서",
  "결국",
]);

const LABEL_COLON_RE =
  /(?:출제의도|힌트|풀이|정답|참고|주의|비고|예시|보기|Key\s*Point|테크닉|전략|해설)\s*:$/i;

const DANGLING_TAIL_RE = /^(?:이다|된다|한다|입니다|됩니다|같다|성립한다)\.?$/;

export const stripWs = (s) => s.replace(/\s+/g, "");

/**
 * Scan rawSolution into protected spans so tokenization NEVER splits inside:
 * - LaTeX display/inline math: $$...$$, $...$, \(...\), \[...\], \begin{env}...\end{env}
 * - AsciiMath backtick math: `...` (54.7% of question_units.raw_note_statement)
 * - HTML tags: <...>
 */
export function scanSegments(text) {
  const segments = []; // { type: 'text'|'math_display'|'math_inline'|'html_tag'|'img_tag'|'block_break', raw, start, end }
  let textBufStart = 0;

  const flushText = (endIdx) => {
    if (endIdx > textBufStart) {
      segments.push({ type: "text", raw: text.slice(textBufStart, endIdx), start: textBufStart, end: endIdx });
    }
  };

  let i = 0;
  while (i < text.length) {
    const ch = text[i];

    // 1) Escaped delimiters outside math: skip
    if (ch === "\\" && (text[i + 1] === "$" || text[i + 1] === "`")) {
      i += 2;
      continue;
    }

    // 2) LaTeX \[...\] or \(...\) or \begin{...}...\end{...}
    if (ch === "\\") {
      const next = text[i + 1];
      if (next === "[" || next === "(") {
        const closeToken = next === "[" ? "\\]" : "\\)";
        const closeIdx = text.indexOf(closeToken, i + 2);
        if (closeIdx !== -1) {
          flushText(i);
          const end = closeIdx + 2;
          segments.push({
            type: next === "[" ? "math_display" : "math_inline",
            raw: text.slice(i, end),
            start: i,
            end,
          });
          i = end;
          textBufStart = i;
          continue;
        }
      }
      const beginMatch = text.slice(i).match(/^\\begin\{([^}]+)\}/);
      if (beginMatch) {
        const envName = beginMatch[1];
        const endToken = `\\end{${envName}}`;
        // Match nested same-name environments if any
        let depth = 1;
        let scan = i + beginMatch[0].length;
        while (scan < text.length && depth > 0) {
          const nextBegin = text.indexOf(`\\begin{${envName}}`, scan);
          const nextEnd = text.indexOf(endToken, scan);
          if (nextEnd === -1) break;
          if (nextBegin !== -1 && nextBegin < nextEnd) {
            depth++;
            scan = nextBegin + `\\begin{${envName}}`.length;
          } else {
            depth--;
            scan = nextEnd + endToken.length;
          }
        }
        if (depth === 0) {
          flushText(i);
          segments.push({ type: "math_display", raw: text.slice(i, scan), start: i, end: scan });
          i = scan;
          textBufStart = i;
          continue;
        }
      }
    }

    // 3) LaTeX $$...$$ or $...$
    if (ch === "$") {
      const isDisplay = text[i + 1] === "$";
      const delim = isDisplay ? "$$" : "$";
      let scan = i + delim.length;
      let found = -1;
      while (scan < text.length) {
        if (text[scan] === "\\" && (text[scan + 1] === "\\" || text[scan + 1] === "$")) {
          scan += 2;
          continue;
        }
        if (isDisplay && text[scan] === "$" && text[scan + 1] === "$") {
          found = scan + 2;
          break;
        }
        if (!isDisplay && text[scan] === "$") {
          found = scan + 1;
          break;
        }
        scan++;
      }
      if (found !== -1) {
        flushText(i);
        segments.push({
          type: isDisplay ? "math_display" : "math_inline",
          raw: text.slice(i, found),
          start: i,
          end: found,
        });
        i = found;
        textBufStart = i;
        continue;
      }
    }

    // 4) AsciiMath backtick `...`
    if (ch === "`") {
      let scan = i + 1;
      let found = -1;
      while (scan < text.length) {
        if (text[scan] === "\\" && text[scan + 1] === "`") {
          scan += 2;
          continue;
        }
        if (text[scan] === "`") {
          found = scan + 1;
          break;
        }
        scan++;
      }
      if (found !== -1) {
        flushText(i);
        segments.push({ type: "math_inline", raw: text.slice(i, found), start: i, end: found });
        i = found;
        textBufStart = i;
        continue;
      }
    }

    // 5) HTML <table>...</table> atomic block (e.g. 증감표 — never split across chunks)
    if (ch === "<" && TABLE_OPEN_RE.test(text.slice(i))) {
      const closeMatch = text.slice(i).match(/<\/table\s*>/i);
      if (closeMatch) {
        flushText(i);
        const end = i + closeMatch.index + closeMatch[0].length;
        segments.push({ type: "table_block", raw: text.slice(i, end), start: i, end });
        i = end;
        textBufStart = i;
        continue;
      }
    }

    // 6) HTML tag <...>
    if (ch === "<") {
      const tagMatch = text.slice(i).match(/^<\/?[a-zA-Z][a-zA-Z0-9-]*(?:\s[^<>]*?)?\/?>/);
      if (tagMatch) {
        flushText(i);
        const raw = tagMatch[0];
        const end = i + raw.length;
        const type = IMG_TAG_RE.test(raw)
          ? "img_tag"
          : BLOCK_END_TAG_RE.test(raw)
            ? "block_break"
            : "html_tag";
        segments.push({ type, raw, start: i, end });
        i = end;
        textBufStart = i;
        continue;
      }
    }

    i++;
  }

  flushText(text.length);
  return segments;
}

/**
 * Split a plain text segment into sub-pieces at:
 * - newlines
 * - Korean/standard sentence endings (outside decimal numbers)
 * - intro cue endings ("~하면", "~이므로", "~대입하면", ":" etc.)
 * - before case/logic transition markers
 * Guarantee: returned pieces concatenated === str
 */
function splitPlainText(str) {
  const cutPoints = new Set([0, str.length]);

  // 1) Newlines
  for (const m of str.matchAll(/\r?\n/g)) {
    cutPoints.add(m.index + m[0].length);
  }

  // 2) Sentence endings (. ? ! 。) followed by whitespace or end, not decimal like 0.5
  for (let i = 0; i < str.length; i++) {
    const c = str[i];
    if (c === "." || c === "?" || c === "!" || c === "。") {
      const prev = i > 0 ? str[i - 1] : "";
      const next = i + 1 < str.length ? str[i + 1] : "";
      if (c === "." && /\d/.test(prev) && /\d/.test(next)) continue; // decimal number
      if (next === "" || /\s/.test(next)) {
        // Consume trailing spaces on same line so next unit starts cleanly
        let end = i + 1;
        while (end < str.length && (str[end] === " " || str[end] === "\t")) end++;
        cutPoints.add(end);
      }
    }
  }

  // 3) Intro cue endings ("~하면", "~이므로", ":" etc.) — enables LLM to split intro from result!
  for (const m of str.matchAll(INTRO_SPLIT_RE)) {
    let end = m.index + m[0].length;
    while (end < str.length && (str[end] === " " || str[end] === "\t")) end++;
    cutPoints.add(end);
  }

  // 4) Before case / logic markers
  for (const m of str.matchAll(CASE_PREFIX_RE)) {
    let pos = m.index;
    if (str[pos] === " " || str[pos] === "\t" || str[pos] === "\n" || str[pos] === "\r") {
      pos++;
    }
    if (pos > 0 && pos < str.length) cutPoints.add(pos);
  }

  const sorted = [...cutPoints].sort((a, b) => a - b);
  const out = [];
  for (let k = 0; k < sorted.length - 1; k++) {
    const piece = str.slice(sorted[k], sorted[k + 1]);
    if (piece.length > 0) out.push(piece);
  }
  return out;
}

const isPureWrapperOrWs = (s) => {
  const noTags = s.replace(/<\/?[a-zA-Z][a-zA-Z0-9-]*(?:\s[^<>]*?)?\/?>/g, "");
  return noTags.trim().length === 0 && !/<img\b/i.test(s);
};

/**
 * Lossless atomic tokenizer for raw_note_statement.
 * Invariant: tokenizeSolution(raw).join('') === raw
 */
export function tokenizeSolution(rawSolution) {
  if (!rawSolution) return [];
  const segs = scanSegments(rawSolution);
  const rawUnits = [];
  let cur = "";

  const pushCur = () => {
    if (cur.length > 0) {
      rawUnits.push(cur);
      cur = "";
    }
  };

  for (const seg of segs) {
    if (seg.type === "math_display" || seg.type === "img_tag" || seg.type === "table_block") {
      pushCur();
      rawUnits.push(seg.raw);
      continue;
    }
    if (seg.type === "block_break") {
      cur += seg.raw;
      pushCur();
      continue;
    }
    if (seg.type === "html_tag" || seg.type === "math_inline") {
      cur += seg.raw;
      continue;
    }
    // Plain text
    const pieces = splitPlainText(seg.raw);
    for (let idx = 0; idx < pieces.length; idx++) {
      const p = pieces[idx];
      const endsWithBreak =
        /\n$/.test(p) ||
        /[.?!。]\s*$/.test(p) ||
        INTRO_ENDINGS_RE.test(p.trim()) ||
        /:$/.test(p.trim());

      // If this piece starts with a case/transition marker and cur already has content, break before it
      if (idx > 0 && cur.trim().length > 0) {
        pushCur();
      }
      cur += p;
      if (endsWithBreak) {
        pushCur();
      }
    }
  }
  pushCur();

  // Merge pure whitespace / wrapper-only fragments (e.g. lone "<div>", "</div>", "<br />") into neighbors
  // so LLM only receives meaningful numbered units while preserving 100% exact string concatenation.
  const merged = [];
  let pendingPrefix = "";
  for (const u of rawUnits) {
    if (isPureWrapperOrWs(u)) {
      // Closing tags / <br/> attach to previous unit ONLY when pendingPrefix is empty (preserves exact order)
      const isClosingOrBr = /^\s*(?:<\/|<br\b)/i.test(u) || u.trim() === "";
      if (merged.length > 0 && isClosingOrBr && pendingPrefix === "") {
        merged[merged.length - 1] += u;
      } else {
        pendingPrefix += u;
      }
    } else {
      merged.push(pendingPrefix + u);
      pendingPrefix = "";
    }
  }
  if (pendingPrefix) {
    if (merged.length > 0) merged[merged.length - 1] += pendingPrefix;
    else merged.push(pendingPrefix);
  }

  return merged;
}

/**
 * Format numbered units cleanly for the Index-Only LLM prompt.
 * Compresses very long image URLs inside the prompt view ONLY (original units stay untouched!).
 */
export function formatNumberedUnitsForPrompt(units) {
  return units
    .map((u, idx) => {
      const compact = u
        .replace(/<img\b[^>]*>/gi, "[IMG]")
        .replace(/<table\b[\s\S]*?<\/table\s*>/gi, "[TABLE]")
        .replace(/\s+/g, " ")
        .trim();
      return `[${idx}] ${compact}`;
    })
    .join("\n");
}

// Shared System Prompt (identical prefix across all Batch requests → enables Gemini Prompt Caching!)
export const CHUNKER_SYSTEM_PROMPT = `당신은 번호가 매겨진 수능 수학 답안 조각들을 '수학적 논리'와 '강사 대사 시 호흡 단위'에 맞추어 묶는 전문 분할기입니다.
학습자가 다음 단계를 스스로 캔버스에서 시도할 수 있도록, 풀이 방법·전제를 제시하는 도입부와 그 결과(수식·전개·결론)를 분리하는 것이 가장 중요합니다.

[절대 규칙]
1. 원문 텍스트를 절대 출력하거나 수정하지 마세요.
2. 설명, 제목, 라벨, 추임새 등 어떤 추가 텍스트도 출력하지 마세요.
3. 각 호흡이 시작되는 인덱스만 0부터 엄격히 증가하는 정수 배열 JSON({"starts": [...]})으로 출력하세요.
4. 모든 인덱스는 0 이상이고 전체 조각 개수 미만이어야 하며, 첫 원소는 반드시 0이어야 합니다.

[분할 기준 — 도입부 분리 + 수학적 논리 + 대사 시 호흡]
1. 도입부와 결과의 분리 (최우선 — 능동 풀이 유도)
   - 풀이 행동이나 전제를 제시하는 도입부("~하면", "~이므로", "~놓으면", "~대입하면", "~정리하면", "~미분하면", "~적분하면", "~치환하면", "~에 의하여", "~로부터", ":")는 뒤에 오는 결과 수식·전개·결론과 반드시 별도의 호흡으로 분리합니다.
   - 도입부 행동 자체에 필요한 인라인 수식(예: "$x=1$을 대입하면", "\`t=x^2\`으로 치환하면")은 도입부 호흡에 유지하고, 그 결과로 도출되는 식·결론부터 다음 호흡으로 시작합니다.
   - 단, 접속어 단어 하나("따라서", "그러므로", "한편", "이때")만 단독 호흡으로 남기지 않습니다.

2. 수학적 논리 단위 (Logical Closure)
   - 도입부 분리 외의 본문은 하나의 수학적 전환 또는 주장(출제의도 / 조건 해석 / 식 설정 / 핵심 변형·계산 / 경우 분류 / 중간값 도출 / 최종 결론)이 완결되도록 묶습니다.
   - "[출제의도] ..." 줄이 맨 앞에 있으면 단독 첫 호흡으로 분리합니다.
   - 경우 분류((i), (ii), (1), (2), ①, ②, [경우 1] 등) 및 논리 전환(한편, 이때, 그런데, 따라서, 그러므로) 앞에서는 가급적 새 호흡을 시작합니다.
   - [IMG](도형·그래프 이미지)는 앞뒤 설명과 맥락상 독립된 시각 호흡으로 자연스럽게 분리하거나, 이미지를 지시하는 짧은 문구 직후에 단독 호흡으로 둡니다.

3. 대사 시 호흡 단위 (Spoken Breath Rhythm)
   - 강사가 실제 강의에서 소리 내어 읽고 판서할 때 한 번의 호흡(대략 3~8초)으로 자연스럽게 끊어 말할 수 있는 분량을 유지합니다.
   - 여러 논리 단계가 한 호흡에 뭉쳐 숨이 차지 않게 나누되, 도입부가 아닌 일반 서술이 지나치게 잘게 쪼개져 말이 뚝뚝 끊기지 않도록 균형을 맞춥니다.
   - 각 호흡의 끝은 강사가 잠시 멈추고 학생의 이해나 필기를 기다릴 수 있는 자연스러운 휴지(pause) 지점이어야 합니다.

[분할 예시]
입력:
[0] [출제의도] 미분을 활용하여 극값 구하기
[1] 양변을 $x$에 대하여 미분하면
[2] $$f'(x)=3x^2-6x$$
[3] $f'(x)=0$에서
[4] $x=0$ 또는 $x=2$이다.
[5] 따라서 극댓값은 $f(0)=1$이다.
출력:
{"starts": [0, 1, 2, 3, 4, 5]}

입력:
[0] 조건 (가)에서 함수 $f(x)$는 실수 전체에서 연속이고
[1] $\\lim_{x \\to 1} f(x) = f(1)$이므로
[2] $a + b = 3$이다.
[3] 한편, 조건 (나)에 의하여
[4] $f'(1) = 3 - 2a = 0$이므로
[5] $a = \\frac{3}{2}$, $b = \\frac{3}{2}$이다.
출력:
{"starts": [0, 2, 3, 4, 5]}

[출력 형식]
반드시 아래 JSON 객체만 출력하세요:
{"starts": [0, 2, 4]}`;

export const CHUNKER_RESPONSE_SCHEMA = {
  type: "OBJECT",
  properties: {
    starts: {
      type: "ARRAY",
      items: { type: "INTEGER" },
    },
  },
  required: ["starts"],
};

// Standard JSON Schema (lowercase types) for Anthropic Structured Outputs
export const CLAUDE_RESPONSE_SCHEMA = {
  type: "object",
  properties: {
    starts: {
      type: "array",
      items: { type: "integer" },
    },
  },
  required: ["starts"],
  additionalProperties: false,
};

export function buildUserPrompt(units) {
  return `[입력 답안 조각 (총 ${units.length}개, 인덱스 0~${units.length - 1})]\n${formatNumberedUnitsForPrompt(units)}`;
}

/**
 * Parse and validate LLM {"starts": [...]} output, then losslessly reconstruct chunks from original units.
 */
export function applyStarts(units, starts) {
  if (!Array.isArray(starts) || starts.length === 0) {
    return { ok: false, error: "starts_empty" };
  }
  const clean = [];
  for (let i = 0; i < starts.length; i++) {
    const v = Number(starts[i]);
    if (!Number.isInteger(v)) return { ok: false, error: `non_integer_start:${starts[i]}` };
    if (v < 0 || v >= units.length) return { ok: false, error: `out_of_range:${v}/${units.length}` };
    if (i === 0 && v !== 0) return { ok: false, error: `first_start_not_zero:${v}` };
    if (i > 0 && v <= clean[i - 1]) return { ok: false, error: `not_strictly_increasing:${clean[i - 1]}->${v}` };
    clean.push(v);
  }

  const chunks = [];
  for (let i = 0; i < clean.length; i++) {
    const from = clean[i];
    const to = i + 1 < clean.length ? clean[i + 1] : units.length;
    chunks.push(units.slice(from, to).join(""));
  }
  return { ok: true, starts: clean, chunks };
}

/**
 * 결정론적 도입부 강제 분리 후처리 (비용 $0, 100% 원문 무손실).
 * LLM이 짧은 문장 등을 이유로 도입부("~이므로", "~하면", "~대입하면", ":")와
 * 뒤따르는 결과 전개·수식·결론을 한 청크로 합쳐둔 경우, 해당 경계(i + 1)를 starts 에 추가한다.
 * 단순 라벨 콜론("출제의도 :", "힌트 :" 등)과 짧은 단독 접속어·어미 꼬리는 분리하지 않는다.
 */
export function enforceIntroSplits(units, starts) {
  if (!Array.isArray(units) || units.length <= 1) return [0];
  if (!Array.isArray(starts) || starts.length === 0) return [0];

  const startSet = new Set(starts.filter((v) => Number.isInteger(v) && v >= 0 && v < units.length));
  startSet.add(0);

  const stripText = (s) => s.replace(/<[^>]+>/g, "").trim();
  const hasRichContent = (u, plain) =>
    /<(?:img|table)\b/i.test(u) ||
    /[$`]|\\\(|\\\[|\\begin\{/.test(u) ||
    (plain.length >= 4 && !DANGLING_TAIL_RE.test(plain));

  for (let i = 0; i < units.length - 1; i++) {
    if (startSet.has(i + 1)) continue;
    const curPlain = stripText(units[i]);
    if (curPlain.length < 5) continue;

    const isIntro =
      INTRO_ENDINGS_RE.test(curPlain) ||
      (/:$/.test(curPlain) && !LABEL_COLON_RE.test(curPlain));
    if (!isIntro) continue;

    const nextUnit = units[i + 1];
    const nextPlain = stripText(nextUnit);
    if (!hasRichContent(nextUnit, nextPlain)) continue;

    startSet.add(i + 1);
  }

  return [...startSet].sort((a, b) => a - b);
}

/**
 * Deterministic rule-based fallback chunker (used when unit count <= 1 or LLM fails after retries).
 * Also 100% lossless via applyStarts.
 */
export function fallbackStarts(units) {
  if (units.length <= 1) return [0];
  const starts = [0];
  let curPlainLen = 0;

  for (let i = 0; i < units.length; i++) {
    const u = units[i];
    const plain = u.replace(/<[^>]+>/g, "").trim();
    const isIntro = INTRO_ENDINGS_RE.test(plain) || /:$/.test(plain);
    const isDisplayOrImg = /<(?:img|table)\b/i.test(u) || /^\s*(?:\$\$|\\\[|\\begin\{)/.test(u);
    const isIntent = /\[출제의도\]/.test(plain);

    if (i > 0) {
      const prevPlain = units[i - 1].replace(/<[^>]+>/g, "").trim();
      const prevWasIntro = INTRO_ENDINGS_RE.test(prevPlain) || /:$/.test(prevPlain);
      const prevWasIntent = /\[출제의도\]/.test(prevPlain);
      const prevWasDisplayOrImg = /<(?:img|table)\b/i.test(units[i - 1]) || /^\s*(?:\$\$|\\\[|\\begin\{)/.test(units[i - 1]);
      const startsWithCase = /^(?:\((?:i{1,3}|iv|v|1|2|3|4|5)\)|[①②③④⑤]|\[경우\s*\d+\]|따라서|그러므로|한편|이때|이\s*때)/.test(plain);

      const shouldSplit =
        prevWasIntro ||
        prevWasIntent ||
        prevWasDisplayOrImg ||
        isDisplayOrImg ||
        startsWithCase ||
        curPlainLen >= 75;

      if (shouldSplit && !LONELY_CONNECTORS.has(prevPlain.replace(/[.,:]/g, ""))) {
        starts.push(i);
        curPlainLen = 0;
      }
    }

    curPlainLen += plain.length;
    if (isIntent || isIntro) {
      curPlainLen = Math.max(curPlainLen, 75);
    }
  }
  return starts;
}

// ---------------- Code-based Chunk Validator ----------------

function checkLossless(rawSolution, chunks) {
  const origNorm = stripWs(rawSolution);
  const chunkNorms = chunks.map(stripWs);
  const joinedNorm = chunkNorms.join("");

  if (origNorm === joinedNorm) return null;

  const minLen = Math.min(origNorm.length, joinedNorm.length);
  let mismatchPos = minLen;
  for (let i = 0; i < minLen; i++) {
    if (origNorm[i] !== joinedNorm[i]) {
      mismatchPos = i;
      break;
    }
  }

  let acc = 0;
  let chunkIndex = chunks.length - 1;
  for (let idx = 0; idx < chunkNorms.length; idx++) {
    if (mismatchPos < acc + chunkNorms[idx].length) {
      chunkIndex = idx;
      break;
    }
    acc += chunkNorms[idx].length;
  }

  const start = Math.max(0, mismatchPos - 15);
  return {
    code: "NOT_LOSSLESS",
    chunkIndex,
    message: `청크 #${chunkIndex} 부근에서 원문과 불일치`,
    detail: {
      mismatchPos,
      expectedSnippet: origNorm.slice(start, mismatchPos + 25),
      actualSnippet: joinedNorm.slice(start, mismatchPos + 25),
    },
  };
}

/**
 * Validate MathJax/LaTeX + AsciiMath backtick (`...`) balance inside a chunk.
 * Returns math spans so HTML validation won't false-positive on inequalities (<, >).
 */
function scanAndValidateMath(chunk) {
  const mathSpans = [];
  let mode = null; // null | '$$' | '$' | '\\(' | '\\[' | '`'
  let spanStart = -1;
  const envStack = [];

  for (let i = 0; i < chunk.length; i++) {
    const ch = chunk[i];

    // Inside AsciiMath backtick mode, only closing ` ends it
    if (mode === "`") {
      if (ch === "\\" && chunk[i + 1] === "`") {
        i++;
        continue;
      }
      if (ch === "`") {
        mathSpans.push([spanStart, i + 1]);
        mode = null;
        spanStart = -1;
      }
      continue;
    }

    if (ch === "\\") {
      const next = chunk[i + 1];
      if (next === "\\" || next === "$" || next === "`") {
        i++;
        continue;
      }
      if (next === "(") {
        if (mode !== null) return { error: "중첩된 \\( 구분자", mathSpans };
        mode = "\\(";
        spanStart = i;
        i++;
        continue;
      }
      if (next === ")") {
        if (mode !== "\\(") return { error: "짝 없는 \\) 구분자", mathSpans };
        mathSpans.push([spanStart, i + 2]);
        mode = null;
        spanStart = -1;
        i++;
        continue;
      }
      if (next === "[") {
        if (mode !== null) return { error: "중첩된 \\[ 구분자", mathSpans };
        mode = "\\[";
        spanStart = i;
        i++;
        continue;
      }
      if (next === "]") {
        if (mode !== "\\[") return { error: "짝 없는 \\] 구분자", mathSpans };
        mathSpans.push([spanStart, i + 2]);
        mode = null;
        spanStart = -1;
        i++;
        continue;
      }

      const rest = chunk.slice(i);
      const beginMatch = rest.match(/^\\begin\{([^}]+)\}/);
      if (beginMatch) {
        if (mode === null && envStack.length === 0) spanStart = i;
        envStack.push(beginMatch[1]);
        i += beginMatch[0].length - 1;
        continue;
      }
      const endMatch = rest.match(/^\\end\{([^}]+)\}/);
      if (endMatch) {
        const expected = envStack.pop();
        if (expected !== endMatch[1]) {
          return { error: `LaTeX 환경 불일치 (${expected ?? "none"} vs ${endMatch[1]})`, mathSpans };
        }
        i += endMatch[0].length - 1;
        if (mode === null && envStack.length === 0 && spanStart !== -1) {
          mathSpans.push([spanStart, i + 1]);
          spanStart = -1;
        }
        continue;
      }
      continue;
    }

    if (ch === "`" && mode === null) {
      mode = "`";
      spanStart = i;
      continue;
    }

    if (ch === "$") {
      const isDouble = chunk[i + 1] === "$";
      if (isDouble) {
        if (mode === null) {
          mode = "$$";
          spanStart = i;
        } else if (mode === "$$") {
          mathSpans.push([spanStart, i + 2]);
          mode = null;
          spanStart = -1;
        } else {
          return { error: `수식 모드(${mode}) 내부에 $$ 혼입`, mathSpans };
        }
        i++;
      } else {
        if (mode === null) {
          mode = "$";
          spanStart = i;
        } else if (mode === "$") {
          mathSpans.push([spanStart, i + 1]);
          mode = null;
          spanStart = -1;
        } else {
          return { error: `수식 모드(${mode}) 내부에 $ 혼입`, mathSpans };
        }
      }
    }
  }

  if (mode !== null) return { error: `닫히지 않은 수식 구분자 (${mode})`, mathSpans };
  if (envStack.length > 0) return { error: `닫히지 않은 LaTeX 환경 (${envStack.join(", ")})`, mathSpans };
  return { error: null, mathSpans };
}

function maskSpans(text, spans) {
  if (spans.length === 0) return text;
  let out = "";
  let cursor = 0;
  for (const [s, e] of spans) {
    out += text.slice(cursor, s) + " ";
    cursor = e;
  }
  return out + text.slice(cursor);
}

/**
 * Check for torn/half-cut HTML tags (e.g. "<img src=..." without ">").
 * Note: Legacy MariaDB rows often have an unclosed outer <div> in rawSolution itself,
 * so we only hard-fail on torn tag syntax, not inherited unclosed block wrappers.
 */
function checkTornHtmlTag(textWithoutMath) {
  // Opening tag cut off before '>' (e.g. '<img src="a.jpg"')
  if (/<[a-zA-Z/][^>]*$/.test(textWithoutMath)) {
    return "청크 끝에서 잘린 HTML 태그 발견";
  }
  // Torn tag attribute tail at start (e.g. ' alt="x"/>') — avoid false positives on '->', '=>', 'a > b'
  if (/^\s*[a-zA-Z][a-zA-Z0-9:-]*\s*=\s*["'][^"']*["'][^<]*>/.test(textWithoutMath)) {
    return "청크 시작 부분에 잘린 HTML 태그 꼬리 발견";
  }
  return null;
}

/**
 * Full deterministic code-based validation of solution chunks.
 * Note: If the rawSolution ITSELF has broken math (legacy typo), we compare against rawSolution
 * so a pre-existing DB typo doesn't cause an infinite retry loop; we still record it as a warning.
 */
export function validateSolutionChunks(rawSolution, chunks) {
  const errors = [];
  const warnings = [];

  if (!Array.isArray(chunks) || chunks.length === 0) {
    errors.push({ code: "EMPTY_CHUNKS", message: "청크 배열이 비어 있습니다." });
    return { ok: false, errors, warnings };
  }

  // 1) Exact lossless check
  const losslessErr = checkLossless(rawSolution, chunks);
  if (losslessErr) errors.push(losslessErr);

  // Check whether original rawSolution itself already had broken math or truncated HTML tail
  const rawMathCheck = scanAndValidateMath(rawSolution);
  const rawHtmlErr = checkTornHtmlTag(maskSpans(rawSolution, rawMathCheck.mathSpans));

  // 2) Per-chunk validation
  chunks.forEach((chunk, idx) => {
    const trimmed = chunk.trim();
    if (!trimmed) {
      errors.push({ code: "EMPTY_CHUNK_ITEM", chunkIndex: idx, message: `빈 청크(#${idx})` });
      return;
    }

    const { error: mathErr, mathSpans } = scanAndValidateMath(chunk);
    if (mathErr) {
      if (rawMathCheck.error) {
        warnings.push({
          code: "RAW_SOURCE_BROKEN_MATH",
          chunkIndex: idx,
          message: `원본 DB 자체에 닫히지 않은 수식 존재 (${mathErr})`,
        });
      } else {
        errors.push({ code: "BROKEN_MATH", chunkIndex: idx, message: `청크 #${idx}: ${mathErr}` });
      }
    }

    const noMath = maskSpans(chunk, mathSpans);
    const tornErr = checkTornHtmlTag(noMath);
    if (tornErr) {
      if (rawHtmlErr && idx === chunks.length - 1) {
        warnings.push({
          code: "RAW_SOURCE_BROKEN_HTML",
          chunkIndex: idx,
          message: `원본 DB 자체 끝부분 HTML 태그 절단 존재 (${tornErr})`,
        });
      } else {
        errors.push({ code: "BROKEN_HTML", chunkIndex: idx, message: `청크 #${idx}: ${tornErr}` });
      }
    }

    // Soft warnings (trigger JEV quality inspection)
    const plainText = noMath.replace(/<[^>]+>/g, "").replace(/[.,:]/g, "").trim();
    if (LONELY_CONNECTORS.has(plainText) && mathSpans.length === 0) {
      warnings.push({
        code: "LONELY_CONNECTOR",
        chunkIndex: idx,
        message: `청크 #${idx}가 단독 접속어("${plainText}")로만 구성됨`,
      });
    }

    if (
      /(?:하면|이므로|놓으면|대입하면|정리하면|미분하면|적분하면|치환하면|의하여|:)\s*(?:\$\$|\\\[|\\begin\{)/.test(
        chunk
      )
    ) {
      warnings.push({
        code: "UNSPLIT_INTRO_WITH_DISPLAY_MATH",
        chunkIndex: idx,
        message: `청크 #${idx}에 도입부와 디스플레이 수식이 함께 묶여 있음`,
      });
    }

    if (plainText.length > 180) {
      warnings.push({
        code: "CHUNK_TOO_LONG",
        chunkIndex: idx,
        message: `청크 #${idx} 텍스트가 한 호흡 기준보다 김 (${plainText.length}자)`,
      });
    }
  });

  return { ok: errors.length === 0, errors, warnings };
}

/**
 * Build JEV (TypeSafe System One) request payload for 2-axis semantic quality evaluation.
 */
export function buildJevQualityBody(jevModel, questionUnitId, rawSolution, chunks) {
  const compactChunkList = chunks
    .map((c, i) => `[청크 ${i + 1}] ${c.replace(/<img\b[^>]*>/gi, "[IMG]").replace(/\s+/g, " ").trim()}`)
    .join("\n");

  const state = [
    `문항 ID: ${questionUnitId}`,
    `[분할된 풀이 청크 (총 ${chunks.length}개)]`,
    compactChunkList,
    "",
    "[참고: 원본 답안 요약 길이]",
    `${rawSolution.length}자`,
  ].join("\n");

  return {
    model: jevModel,
    state,
    questions: {
      intro_split: {
        type: "choice",
        instructions:
          "수능 수학 답안에서 전개 행동/전제를 제시하는 도입부('~하면', '~이므로', '~놓으면', '~대입하면', ':' 등)가 뒤에 오는 결과 수식·결론과 적절히 별도 청크로 분리되어 학습자가 스스로 시도할 수 있는가?",
        criteria: {
          pass: "도입부 구문이 존재하며, 뒤에 오는 결과 수식·결론과 능동적 풀이에 적합하게 잘 분리됨",
          not_applicable: "풀이가 짧거나 단순 나열·계산 위주여서 분리해야 할 명확한 도입부 구문이 없음",
          fail: "명확한 도입부 구문이 있는데 바로 뒤 결과 수식·결론과 한 청크에 붙어 있거나 어색하게 잘림",
        },
      },
      breath_rhythm: {
        type: "choice",
        instructions:
          "각 청크가 강사의 실제 강의 대사 시 한 호흡(3~8초) 및 1개의 수학적 논리 단위로 자연스러운가?",
        criteria: {
          good: "대부분의 청크가 수학적 논리와 대사 호흡 단위로 자연스러움",
          too_long: "여러 논리 단계가 한 청크에 뭉쳐 있어 한 호흡으로 너무 김",
          too_choppy: "의미 없는 짧은 조각이나 단독 접속어로 너무 잘게 쪼개져 흐름이 끊김",
        },
      },
    },
  };
}
