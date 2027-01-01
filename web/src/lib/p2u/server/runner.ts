import Anthropic from "@anthropic-ai/sdk";
import { postJson } from "../../server/selectors/common.ts";
import { toGeminiSchema } from "../../e2c/adapters/common.ts";
import { withRetry } from "../../e2c/retry.ts";
import { decideConsensus, resolveJevVote } from "../decide.ts";
import { buildJevBody, buildProblemPrompt, buildUnitCatalogBlock, outputSchema, P2U_SYSTEM_PROMPT } from "../prompt.ts";
import {
  OUT_OF_CURRICULUM,
  type CurriculumFit,
  type JevVote,
  type ModelVote,
  type P2uProblemInput,
  type TargetUnitOption,
} from "../types.ts";
import { loadFiveBookProblems, loadTargetUnits, upsertPendingReview, type ProblemFilter, type Queryable } from "./store.ts";

const GEMINI_BASE = "https://generativelanguage.googleapis.com/v1beta";
const TIMEOUT_MS = 60000;

function parseVoteJson(text: string): ModelVote | null {
  try {
    const cleaned = text.replace(/^```json\s*/i, "").replace(/```\s*$/, "").trim();
    const match = cleaned.match(/\{[\s\S]*\}/);
    const obj = JSON.parse(match ? match[0] : cleaned) as Record<string, unknown>;
    const unitId = typeof obj.unitId === "string" ? obj.unitId.trim() : "";
    const confidence = typeof obj.confidence === "number" ? obj.confidence : Number(obj.confidence);
    const fitRaw = typeof obj.curriculumFit === "string" ? obj.curriculumFit : "standard";
    const curriculumFit: CurriculumFit =
      fitRaw === "advanced" || fitRaw === "out_of_curriculum" ? fitRaw : "standard";
    const outReason = typeof obj.outReason === "string" && obj.outReason.trim() ? obj.outReason.trim() : null;
    const reason = typeof obj.reason === "string" ? obj.reason.trim().slice(0, 300) : "";
    if (!unitId || !Number.isFinite(confidence)) return null;
    return { unitId, confidence, curriculumFit, outReason, reason };
  } catch {
    return null;
  }
}

async function callGemini(catalogBlock: string, p: P2uProblemInput, allowedIds: string[]): Promise<ModelVote | null> {
  const key = process.env.GEMINI_API_KEY;
  if (!key) return null;
  const model = process.env.GEMINI_MODEL || "gemini-4-carbon";
  const body = {
    systemInstruction: { parts: [{ text: P2U_SYSTEM_PROMPT }] },
    contents: [{ role: "user", parts: [{ text: catalogBlock }, { text: buildProblemPrompt(p) }] }],
    generationConfig: {
      temperature: 0,
      thinkingConfig: { thinkingLevel: process.env.GEMINI_THINKING_LEVEL || "low" },
      responseMimeType: "application/json",
      responseSchema: toGeminiSchema(outputSchema(null, true)),
    },
  };
  const raw = (await withRetry(() =>
    postJson(`${GEMINI_BASE}/models/${model}:generateContent`, { "x-goog-api-key": key }, body, TIMEOUT_MS)
  )) as { candidates?: { content?: { parts?: { text?: string }[] } }[] };
  const text = raw.candidates?.[0]?.content?.parts?.map((x) => x.text ?? "").join("") ?? "";
  return parseVoteJson(text);
}

let claudeClient: Anthropic | null = null;
async function callClaude(catalogBlock: string, p: P2uProblemInput): Promise<ModelVote | null> {
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) return null;
  if (!claudeClient) claudeClient = new Anthropic({ apiKey: key, maxRetries: 4, timeout: TIMEOUT_MS });
  const model = process.env.CLAUDE_MODEL || "claude-sonnet-5-5";
  const res = await claudeClient.messages.create({
    model,
    max_tokens: 500,
    output_config: { effort: "low", format: { type: "json_schema", schema: outputSchema(null, false) } },
    system: [{ type: "text", text: P2U_SYSTEM_PROMPT }],
    messages: [
      {
        role: "user",
        content: [
          { type: "text", text: catalogBlock, cache_control: { type: "ephemeral" } },
          { type: "text", text: buildProblemPrompt(p) },
        ],
      },
    ],
  });
  const text = res.content.filter((c) => c.type === "text").map((c) => c.text).join("");
  return parseVoteJson(text);
}

async function callJev(
  p: P2uProblemInput,
  g: ModelVote,
  c: ModelVote,
  unitLabel: (id: string) => string
): Promise<JevVote> {
  const key = process.env.JEV_API_KEY || process.env.JEV_KEY;
  if (!key) return { choice: null, confidence: 0, error: "not_configured" };
  const url = process.env.JEV_API_URL || "https://api.typesafe.ai/v1/systemone";
  const model = process.env.JEV_MODEL || "jev-latest";
  const body = buildJevBody(
    model,
    p,
    { vote: g, label: unitLabel(g.unitId) },
    { vote: c, label: unitLabel(c.unitId) }
  );
  const raw = (await withRetry(() =>
    postJson(url, { Authorization: `Bearer ${key}` }, body, 30000)
  )) as { answers?: { target_unit?: { choice?: string; confidence?: number } } };
  const a = raw.answers?.target_unit;
  if (!a || (a.choice !== "A" && a.choice !== "B")) return { choice: null, confidence: 0, error: "jev_invalid" };
  return { choice: a.choice, confidence: a.confidence ?? 0.5 };
}

export interface RunOptions extends ProblemFilter {
  dryRun?: boolean;
  concurrency?: number;
  onProgress?: (msg: string) => void;
}

export interface RunSummary {
  dryRun: boolean;
  unitCount: number;
  targetProblems: number;
  processed: number;
  autoReady: number;
  needsReview: number;
  jevResolved: number;
  keptDecided: number;
  failed: number;
}

export async function runP2uClassification(db: Queryable, opts: RunOptions = {}): Promise<RunSummary> {
  const units = await loadTargetUnits(db);
  const problems = await loadFiveBookProblems(db, opts);
  const summary: RunSummary = {
    dryRun: !!opts.dryRun,
    unitCount: units.length,
    targetProblems: problems.length,
    processed: 0,
    autoReady: 0,
    needsReview: 0,
    jevResolved: 0,
    keptDecided: 0,
    failed: 0,
  };
  if (opts.dryRun || problems.length === 0) return summary;

  const catalogBlock = buildUnitCatalogBlock(units);
  const allowedList = [...units.map((u) => u.unitId), OUT_OF_CURRICULUM];
  const allowedSet = new Set(allowedList);
  const unitMap = new Map<string, TargetUnitOption>(units.map((u) => [u.unitId, u]));
  const unitLabel = (id: string) => {
    if (id === OUT_OF_CURRICULUM) return `${OUT_OF_CURRICULUM} (과정 외)`;
    const u = unitMap.get(id);
    return u ? `${u.unitId} (${u.subjectName} > ${u.unitName})` : id;
  };

  const concurrency = Math.max(1, Math.min(opts.concurrency ?? 4, 10));
  let idx = 0;

  const worker = async () => {
    while (idx < problems.length) {
      const p = problems[idx++];
      try {
        const [g, c] = await Promise.all([
          callGemini(catalogBlock, p, allowedList),
          callClaude(catalogBlock, p),
        ]);
        const consensus = decideConsensus(g, c, allowedSet);
        let decided = consensus.kind === "decided" ? consensus.row : null;
        if (consensus.kind === "disagree") {
          const jev = await callJev(p, consensus.gemini, consensus.claude, unitLabel);
          decided = resolveJevVote(jev, consensus.gemini, consensus.claude);
          summary.jevResolved++;
        }
        if (!decided) {
          summary.failed++;
          opts.onProgress?.(`[INCOMPLETE] P#${p.problemId}: g=${JSON.stringify(g)} c=${JSON.stringify(c)}`);
          continue;
        }
        const saved = await upsertPendingReview(db, {
          problemId: p.problemId,
          currentUnitIds: p.currentUnitIds,
          ...decided,
        });
        summary.processed++;
        if (saved === "kept_decided") summary.keptDecided++;
        else if (decided.reviewBucket === "auto_ready") summary.autoReady++;
        else summary.needsReview++;
        opts.onProgress?.(
          `[${summary.processed}/${problems.length}] P#${p.problemId} (${p.externalId}) → ${decided.proposedUnitId} (${decided.reviewBucket}, ${decided.judgedBy})`
        );
      } catch (err) {
        summary.failed++;
        opts.onProgress?.(`[ERR] P#${p.problemId}: ${(err as Error).message}`);
      }
    }
  };

  await Promise.all(Array.from({ length: concurrency }, () => worker()));
  return summary;
}
