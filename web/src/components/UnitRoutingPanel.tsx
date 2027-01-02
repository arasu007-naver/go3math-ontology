"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import MathView from "@/components/MathView";
import UnitFormModal from "@/components/concept-examples/UnitFormModal";
import { api } from "@/lib/api";
import type { QuestionUnitSaveResponse } from "@/lib/server/questionUnitEdit";

const HTML_CLASS =
  "break-words space-y-1 [&_img]:max-w-full [&_img]:bg-white [&_img]:rounded [&_img]:p-1 [&_table]:border-collapse [&_td]:border [&_td]:border-white/20 [&_td]:px-1.5 [&_th]:border [&_th]:border-white/20 [&_th]:px-1.5";
const isHtmlText = (s: string) => /<[a-z][\s\S]*>/i.test(s);
import { OUT_OF_CURRICULUM, type ApplySummary } from "@/lib/p2u/types";
import type { ReviewItemDTO, ReviewListResponse, ReviewSummaryDTO } from "@/lib/p2u/server/store";

const SUBJECT_FILTERS = [
  { value: "ALL", label: "전체" },
  { value: "L4-HCM1-", label: "공통수학1" },
  { value: "L4-HCM2-", label: "공통수학2" },
  { value: "L4-HALG-", label: "대수" },
  { value: "L4-HCAL1-", label: "미적분Ⅰ" },
  { value: "L4-HPS-", label: "확률과 통계" },
  { value: OUT_OF_CURRICULUM, label: "과정 외" },
] as const;

type TabKey = "needs_review" | "auto_ready" | "approved" | "on_hold";

interface TreeChapter {
  unitId: string;
  name: string;
  grade?: number | null;
}
interface TreeSubject {
  id: string;
  name: string;
  chapters: TreeChapter[];
}
interface TreeTrack {
  id: string;
  name: string;
  subjects: TreeSubject[];
}

interface UnitLocation {
  trackId: string;
  subjectId: string;
  unitId: string;
  label: string;
}

function UnitCascadingSelect({
  problemId,
  value,
  tracks,
  unitIndex,
  onChange,
}: {
  problemId: number;
  value: string;
  tracks: TreeTrack[];
  unitIndex: Map<string, UnitLocation>;
  onChange: (nextUnitId: string) => void;
}) {
  const isOut = value === OUT_OF_CURRICULUM;
  const loc = !isOut ? unitIndex.get(value) : undefined;
  const activeTrackId = isOut ? OUT_OF_CURRICULUM : loc?.trackId ?? tracks[0]?.id ?? "";
  const activeTrack = isOut ? null : tracks.find((t) => t.id === activeTrackId) ?? tracks[0] ?? null;
  const activeSubjectId = isOut
    ? ""
    : loc?.subjectId ?? activeTrack?.subjects[0]?.id ?? "";
  const activeSubject = isOut
    ? null
    : activeTrack?.subjects.find((s) => s.id === activeSubjectId) ?? activeTrack?.subjects[0] ?? null;
  const chapters = activeSubject?.chapters ?? [];

  const handleTrackChange = (nextTrackId: string) => {
    if (nextTrackId === OUT_OF_CURRICULUM) {
      onChange(OUT_OF_CURRICULUM);
      return;
    }
    const tr = tracks.find((t) => t.id === nextTrackId);
    const firstUnit = tr?.subjects[0]?.chapters[0]?.unitId;
    if (firstUnit) onChange(firstUnit);
  };

  const handleSubjectChange = (nextSubjectId: string) => {
    const sub = activeTrack?.subjects.find((s) => s.id === nextSubjectId);
    const firstUnit = sub?.chapters[0]?.unitId;
    if (firstUnit) onChange(firstUnit);
  };

  const selectClass =
    "rounded-lg border border-white/15 bg-black/50 px-2 py-1 text-[11px] text-gray-100 focus:border-violet-400/60 focus:outline-none";

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <select
        aria-label="과정 선택"
        data-testid={`p2u-track-${problemId}`}
        value={activeTrackId}
        onChange={(e) => handleTrackChange(e.target.value)}
        className={selectClass}
      >
        {tracks.map((t) => (
          <option key={t.id} value={t.id} className="bg-[#0f1523]">
            {t.name}
          </option>
        ))}
        <option value={OUT_OF_CURRICULUM} className="bg-[#0f1523]">
          과정 외 ({OUT_OF_CURRICULUM})
        </option>
      </select>

      {!isOut && activeTrack && (
        <>
          <select
            aria-label="과목 선택"
            data-testid={`p2u-subject-${problemId}`}
            value={activeSubject?.id ?? ""}
            onChange={(e) => handleSubjectChange(e.target.value)}
            className={selectClass}
          >
            {activeTrack.subjects.map((sub) => (
              <option key={sub.id} value={sub.id} className="bg-[#0f1523]">
                {sub.name}
              </option>
            ))}
          </select>

          <select
            aria-label="단원 선택"
            data-testid={`p2u-unit-${problemId}`}
            value={chapters.some((c) => c.unitId === value) ? value : chapters[0]?.unitId ?? ""}
            onChange={(e) => onChange(e.target.value)}
            className={selectClass}
          >
            {chapters.map((ch) => (
              <option key={ch.unitId} value={ch.unitId} className="bg-[#0f1523]">
                {ch.grade ? `[중${ch.grade}] ` : ""}
                {ch.name}
              </option>
            ))}
          </select>
        </>
      )}
    </div>
  );
}

export default function UnitRoutingPanel() {
  const [open, setOpen] = useState(false);
  const [subject, setSubject] = useState<string>("ALL");
  const [selectedUnitId, setSelectedUnitId] = useState<string>("");
  const [tab, setTab] = useState<TabKey>("needs_review");
  const [loading, setLoading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [runningUnit, setRunningUnit] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [summary, setSummary] = useState<ReviewSummaryDTO | null>(null);
  const [items, setItems] = useState<ReviewItemDTO[]>([]);
  const [tracks, setTracks] = useState<TreeTrack[]>([]);
  const [overrides, setOverrides] = useState<Record<number, string>>({});
  const [openSolutions, setOpenSolutions] = useState<Record<number, boolean>>({});
  const [editingItem, setEditingItem] = useState<ReviewItemDTO | null>(null);

  const unitIndex = useMemo(() => {
    const map = new Map<string, UnitLocation>();
    for (const tr of tracks) {
      for (const s of tr.subjects) {
        for (const ch of s.chapters) {
          map.set(ch.unitId, {
            trackId: tr.id,
            subjectId: s.id,
            unitId: ch.unitId,
            label: `${s.name} > ${ch.name}`,
          });
        }
      }
    }
    return map;
  }, [tracks]);

  const formatUnit = useCallback(
    (unitId: string) => {
      if (unitId === OUT_OF_CURRICULUM) return "과정 외";
      const loc = unitIndex.get(unitId);
      return loc ? `${loc.label} (${unitId})` : unitId;
    },
    [unitIndex]
  );

  const loadUnits = useCallback(async () => {
    try {
      const res = await api("/api/math-ontology/tree");
      if (!res.ok) return;
      const data = (await res.json()) as { tracks?: TreeTrack[] };
      if (Array.isArray(data.tracks)) {
        setTracks(
          data.tracks.map((tr) => ({
            id: tr.id,
            name: tr.name,
            subjects: (tr.subjects ?? []).map((s) => ({
              id: s.id,
              name: s.name,
              chapters: (s.chapters ?? []).map((ch) => ({
                unitId: ch.unitId,
                name: ch.name,
                grade: ch.grade ?? null,
              })),
            })),
          }))
        );
      }
    } catch {
      // ignore tree load error
    }
  }, []);

  const subjectChapters = useMemo(() => {
    if (!subject.startsWith("L4-")) return [];
    const list: TreeChapter[] = [];
    for (const tr of tracks) {
      for (const s of tr.subjects) {
        for (const ch of s.chapters) {
          if (ch.unitId.startsWith(subject)) list.push(ch);
        }
      }
    }
    return list;
  }, [tracks, subject]);

  const activePrefix = selectedUnitId || subject;

  const loadReviews = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const qs = new URLSearchParams();
      if (activePrefix !== "ALL") qs.set("subject", activePrefix);
      if (tab === "approved") {
        qs.set("status", "approved");
      } else if (tab === "on_hold") {
        qs.set("status", "on_hold");
      } else {
        qs.set("status", "pending");
        qs.set("bucket", tab);
      }
      qs.set("limit", "50");
      const res = await api(`/api/p2u/reviews?${qs.toString()}`);
      const data = (await res.json().catch(() => ({}))) as Partial<ReviewListResponse> & { error?: string };
      if (!res.ok) {
        setError(data.error || `조회 실패 (HTTP ${res.status})`);
        return;
      }
      setSummary(data.summary ?? null);
      setItems(Array.isArray(data.items) ? data.items : []);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }, [activePrefix, tab]);

  useEffect(() => {
    if (!open) return;
    if (tracks.length === 0) void loadUnits();
    void loadReviews();
  }, [open, loadUnits, loadReviews, tracks.length]);

  const handleBulkApprove = async () => {
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const res = await api("/api/p2u/reviews/decide", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode: "bulk_auto_ready", subjectPrefix: activePrefix }),
      });
      const data = (await res.json().catch(() => ({}))) as { approved?: number; error?: string };
      if (!res.ok) {
        setError(data.error || `일괄 승인 실패 (HTTP ${res.status})`);
        return;
      }
      setMessage(`자동 승인 후보 ${data.approved ?? 0}건을 승인했습니다.`);
      await loadReviews();
    } finally {
      setBusy(false);
    }
  };

  const handleSingleDecide = async (item: ReviewItemDTO, status: "approved" | "rejected" | "on_hold") => {
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const chosen = overrides[item.problemId];
      const overrideUnitId =
        chosen && chosen !== item.proposedUnitId ? chosen : item.overrideUnitId ?? null;
      const res = await api("/api/p2u/reviews/decide", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode: "single", problemId: item.problemId, status, overrideUnitId }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setError(data.error || `처리 실패 (HTTP ${res.status})`);
        return;
      }
      setItems((prev) => prev.filter((x) => x.problemId !== item.problemId));
      await loadReviews();
    } finally {
      setBusy(false);
    }
  };

  const isUnassigned = (item: ReviewItemDTO) => {
    const effectiveUnit = item.overrideUnitId ?? item.proposedUnitId;
    const invalid =
      tracks.length > 0 &&
      (!effectiveUnit || (effectiveUnit !== OUT_OF_CURRICULUM && !unitIndex.has(effectiveUnit)));
    return invalid || item.currentUnitIds.length === 0;
  };

  const handleAssignUnit = async (item: ReviewItemDTO) => {
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const unitId = overrides[item.problemId] ?? tracks[0]?.subjects[0]?.chapters[0]?.unitId ?? "";
      if (!unitId) {
        setError("할당할 단원을 선택하세요.");
        return;
      }
      const res = await api("/api/p2u/reviews/decide", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "single",
          problemId: item.problemId,
          status: "approved",
          overrideUnitId: unitId,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setError(data.error || `단원 할당 실패 (HTTP ${res.status})`);
        return;
      }
      setMessage(
        `P#${item.problemId} 단원을 ${formatUnit(unitId)}(으)로 할당했습니다. '승인분 DB 반영'으로 반영하세요.`
      );
      setOverrides((prev) => {
        const next = { ...prev };
        delete next[item.problemId];
        return next;
      });
      await loadReviews();
    } finally {
      setBusy(false);
    }
  };

  const handleApply = async (prefix: string) => {
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const res = await api("/api/p2u/apply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          tab === "approved"
            ? { subjectPrefix: prefix, dryRun: false, force: true }
            : { subjectPrefix: prefix, dryRun: false }
        ),
      });
      const data = (await res.json().catch(() => ({}))) as Partial<ApplySummary> & { error?: string };
      if (!res.ok) {
        setError(data.error || `DB 반영 실패 (HTTP ${res.status})`);
        return;
      }
      const conflictIds = data.skipped?.conflict ?? [];
      const inactiveIds = data.skipped?.inactive ?? [];
      const unknownIds = data.skipped?.unknown_unit ?? [];
      const allSkipIds = [...conflictIds, ...inactiveIds, ...unknownIds];
      let budget = 20;
      const groups: string[] = [];
      for (const [label, ids] of [["수동 보호", conflictIds], ["비활성", inactiveIds], ["없는 단원", unknownIds]] as const) {
        if (ids.length === 0 || budget <= 0) continue;
        const shown = ids.slice(0, budget);
        budget -= shown.length;
        groups.push(`${label} ${shown.map((id) => `P#${id}`).join(", ")}`);
      }
      let msg = `DB 반영 완료: 이동 ${data.moved ?? 0} · 병합 ${data.merged ?? 0} · 과정외 ${data.outOfCurriculum ?? 0}`;
      if (conflictIds.length > 0) msg += ` · 수동 보호 스킵 ${conflictIds.length}`;
      if (inactiveIds.length > 0) msg += ` · 비활성 스킵 ${inactiveIds.length}`;
      if (unknownIds.length > 0) msg += ` · 없는 단원 스킵 ${unknownIds.length}`;
      if (allSkipIds.length > 0) {
        msg += ` (스킵 문제: ${groups.join(" / ")}`;
        if (allSkipIds.length > 20) msg += ` 외 ${allSkipIds.length - 20}건`;
        msg += ")";
      }
      setMessage(msg);
      await loadReviews();
    } finally {
      setBusy(false);
    }
  };

  const handleApplyOut = async () => {
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const res = await api("/api/p2u/apply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          subject === OUT_OF_CURRICULUM
            ? { subjectPrefix: OUT_OF_CURRICULUM, dryRun: false, includePending: true }
            : { subjectPrefix: OUT_OF_CURRICULUM, dryRun: false }
        ),
      });
      const data = (await res.json().catch(() => ({}))) as Partial<ApplySummary> & { error?: string };
      if (!res.ok) {
        setError(data.error || `교육 외 과정 DB 반영 실패 (HTTP ${res.status})`);
        return;
      }
      const skippedTotal = Object.values(data.skipped ?? {}).reduce(
        (n, v) => n + (Array.isArray(v) ? v.length : typeof v === "number" ? v : 0),
        0
      );
      setMessage(
        `교육 외 과정 문제 DB 반영 완료: 과정외 ${data.outOfCurriculum ?? 0} (대상 ${data.targets ?? 0})` +
          (skippedTotal > 0 ? ` · 스킵 ${skippedTotal}` : "")
      );
      await loadReviews();
    } finally {
      setBusy(false);
    }
  };

  const handleRunUnit = async () => {
    if (!selectedUnitId || runningUnit) return;
    setRunningUnit(true);
    setError("");
    setMessage("");
    try {
      const res = await api("/api/p2u/run", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ unitId: selectedUnitId, onlyUnreviewed: true }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        processed?: number;
        autoReady?: number;
        needsReview?: number;
        failed?: number;
        error?: string;
      };
      if (!res.ok) {
        setError(data.error || `단원 AI 분류 실패 (HTTP ${res.status})`);
        return;
      }
      setMessage(
        `${formatUnit(selectedUnitId)} 분류 완료: 처리 ${data.processed ?? 0}건 (자동후보 ${data.autoReady ?? 0} · 검수필요 ${data.needsReview ?? 0}` +
          ((data.failed ?? 0) > 0 ? ` · 실패 ${data.failed}` : "") +
          ")"
      );
      await loadReviews();
    } finally {
      setRunningUnit(false);
    }
  };

  const handleUnitSaved = (result: QuestionUnitSaveResponse) => {
    const target = editingItem;
    setEditingItem(null);
    if (!target) return;
    setMessage(`문제 #${target.externalId}를 저장했습니다.`);
    if (result.kgSync?.error) {
      setError(`원본은 저장했지만 KG 반영에 실패했습니다: ${result.kgSync.error}`);
    }
    setItems((prev) =>
      prev.map((it) =>
        it.problemId === target.problemId
          ? {
              ...it,
              problemHtml: result.problem.problemHtml,
              solutionHtml: result.problem.solutionHtml ?? "",
              answerHtml: result.problem.answerHtml ?? "",
            }
          : it
      )
    );
  };

  return (
    <div
      className={
        open
          ? "mt-3 pt-3 border-t border-white/10 flex-1 min-h-0 flex flex-col"
          : "mt-3 pt-3 border-t border-white/10"
      }
    >
      <div className="flex flex-wrap items-center gap-3">
        <span className="w-12 font-semibold text-gray-300">교재</span>
        <button
          type="button"
          data-testid="p2u-toggle"
          onClick={() => setOpen((v) => !v)}
          className="px-3 py-1 rounded-full border border-white/10 text-xs font-semibold text-gray-300 cursor-pointer hover:bg-white/10"
        >
          {open ? "교재 단원 재할당 닫기" : "교재 단원 재할당"}
        </button>
        {summary && (
          <span className="text-xs text-gray-400">
            검수필요 {summary.pendingNeedsReview} · 자동후보 {summary.pendingAutoReady} · 승인됨 {summary.approved} · 보류 {summary.onHold} · 반영완료 {summary.applied}
          </span>
        )}
      </div>

      {open && (
        <div
          data-testid="p2u-panel"
          className="mt-3 flex-1 min-h-0 flex flex-col gap-3 rounded-xl border border-white/10 bg-black/20 p-3"
        >
          <div className="flex flex-wrap items-center gap-2">
            <select
              data-testid="p2u-subject-select"
              value={subject}
              onChange={(e) => {
                setSubject(e.target.value);
                setSelectedUnitId("");
              }}
              className="rounded-lg border border-white/15 bg-black/40 px-2 py-1 text-xs text-gray-200"
            >
              {SUBJECT_FILTERS.map((f) => (
                <option key={f.value} value={f.value}>
                  {f.label}
                </option>
              ))}
            </select>
            <button
              type="button"
              data-testid="p2u-filter-out-of-curriculum"
              aria-pressed={subject === OUT_OF_CURRICULUM ? "true" : "false"}
              onClick={() => {
                setSubject(subject === OUT_OF_CURRICULUM ? "ALL" : OUT_OF_CURRICULUM);
                setSelectedUnitId("");
              }}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold border ${
                subject === OUT_OF_CURRICULUM
                  ? "border-sky-400/60 bg-sky-500/20 text-sky-200"
                  : "border-white/10 text-gray-400 hover:bg-white/5"
              }`}
            >
              과정 외
            </button>

            {(
              [
                ["needs_review", `검수 필요 (${summary?.pendingNeedsReview ?? 0})`],
                ["auto_ready", `자동 승인 후보 (${summary?.pendingAutoReady ?? 0})`],
                ["approved", `승인됨 (${summary?.approved ?? 0})`],
                ["on_hold", `보류 (${summary?.onHold ?? 0})`],
              ] as [TabKey, string][]
            ).map(([k, label]) => (
              <button
                key={k}
                type="button"
                data-testid={`p2u-tab-${k}`}
                onClick={() => setTab(k)}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold border ${
                  tab === k ? "border-sky-400/60 bg-sky-500/20 text-sky-200" : "border-white/10 text-gray-400 hover:bg-white/5"
                }`}
              >
                {label}
              </button>
            ))}

            <div className="ml-auto flex items-center gap-2">
              <button
                type="button"
                data-testid="p2u-bulk-approve"
                disabled={busy}
                onClick={handleBulkApprove}
                className="px-2.5 py-1 rounded-lg text-xs font-semibold border border-emerald-400/50 bg-emerald-500/15 text-emerald-200 hover:bg-emerald-500/25 disabled:opacity-50"
              >
                자동 승인 후보 일괄 승인
              </button>
              <button
                type="button"
                data-testid="p2u-apply-btn"
                disabled={busy || runningUnit}
                onClick={() => handleApply(activePrefix)}
                title={
                  tab === "approved"
                    ? "승인됨 목록 전체를 DB에 반영합니다(수동 보호 엣지·비활성 문제 포함)"
                    : "승인된 문제를 DB에 반영합니다(수동 보호 엣지는 건너뜀)"
                }
                className="px-2.5 py-1 rounded-lg text-xs font-semibold border border-amber-400/50 bg-amber-500/15 text-amber-200 hover:bg-amber-500/25 disabled:opacity-50"
              >
                승인분 DB 반영
              </button>
              <button
                type="button"
                data-testid="p2u-apply-out-btn"
                title={
                  subject === OUT_OF_CURRICULUM
                    ? "과정 외 목록 전체(미승인 포함, 보류·거절 제외)를 DB에 반영합니다"
                    : "승인된 과정 외 문제만 DB에 반영합니다"
                }
                disabled={busy || runningUnit}
                onClick={handleApplyOut}
                className="px-2.5 py-1 rounded-lg text-xs font-semibold border border-rose-400/50 bg-rose-500/15 text-rose-200 hover:bg-rose-500/25 disabled:opacity-50"
              >
                교육 외 과정 문제 DB 반영
              </button>
            </div>
          </div>

          {subjectChapters.length > 0 && (
            <div data-testid="p2u-unit-buttons" className="flex flex-wrap items-center gap-1.5 pt-1 border-t border-white/10">
              <button
                type="button"
                data-testid="p2u-unit-btn-ALL"
                onClick={() => setSelectedUnitId("")}
                className={`px-2 py-0.5 rounded-full text-[11px] font-semibold border cursor-pointer ${
                  selectedUnitId === ""
                    ? "border-violet-400/70 bg-violet-500/25 text-violet-100"
                    : "border-white/10 text-gray-400 hover:bg-white/5"
                }`}
              >
                과목 전체
              </button>
              {subjectChapters.map((ch, idx) => (
                <button
                  key={ch.unitId}
                  type="button"
                  data-testid={`p2u-unit-btn-${ch.unitId}`}
                  onClick={() => setSelectedUnitId(ch.unitId)}
                  className={`px-2 py-0.5 rounded-full text-[11px] font-semibold border cursor-pointer ${
                    selectedUnitId === ch.unitId
                      ? "border-violet-400/70 bg-violet-500/25 text-violet-100"
                      : "border-white/10 text-gray-300 hover:bg-white/5"
                  }`}
                >
                  {idx + 1}. {ch.name}
                </button>
              ))}
              {selectedUnitId && (
                <button
                  type="button"
                  data-testid="p2u-run-unit-btn"
                  disabled={busy || runningUnit}
                  onClick={handleRunUnit}
                  className="ml-auto px-2.5 py-0.5 rounded-full text-[11px] font-semibold border border-sky-400/60 bg-sky-500/20 text-sky-200 hover:bg-sky-500/30 disabled:opacity-50 cursor-pointer"
                >
                  {runningUnit ? "분류 실행 중…" : "이 단원 AI 분류"}
                </button>
              )}
            </div>
          )}

          {message && (
            <div data-testid="p2u-message" className="text-xs text-emerald-300">
              {message}
            </div>
          )}
          {error && (
            <div data-testid="p2u-error" className="text-xs text-red-300">
              {error}
            </div>
          )}

          {loading ? (
            <p className="text-xs text-gray-400">불러오는 중…</p>
          ) : items.length === 0 ? (
            <p className="text-xs text-gray-500">표시할 항목이 없습니다.</p>
          ) : (
            <div className="flex-1 min-h-0 space-y-2 overflow-y-auto pr-1">
              {items.map((item) => {
                const selectedUnit = overrides[item.problemId] ?? item.overrideUnitId ?? item.proposedUnitId;
                const bodyText = item.problemHtml || item.problemSnippet;
                const hasSolution = Boolean(item.answerHtml?.trim() || item.solutionHtml?.trim());
                const solOpen = Boolean(openSolutions[item.problemId]);
                return (
                  <div
                    key={item.problemId}
                    data-testid={`p2u-card-${item.problemId}`}
                    className="rounded-lg border border-white/10 bg-white/[0.03] p-2.5 space-y-1.5 text-xs"
                  >
                    <div className="flex flex-wrap items-center gap-2 text-[11px] text-gray-300">
                      <span className="font-mono text-sky-300">P#{item.problemId}</span>
                      <span className="font-mono text-gray-400">{item.externalId}</span>
                      <span>
                        {item.sourceBook} / {item.sectionLabel}
                      </span>
                      <span className="px-1.5 py-0.5 rounded bg-white/10 text-[10px]">
                        {item.judgedBy} · {Math.round(item.confidence * 100)}% · {item.curriculumFit}
                      </span>
                      <div className="ml-auto flex items-center gap-2">
                        <button
                          type="button"
                          data-testid={`p2u-edit-${item.problemId}`}
                          disabled={!(item.legacyQuestionUnitId != null && item.legacyQuestionUnitId > 0)}
                          title={
                            item.legacyQuestionUnitId != null && item.legacyQuestionUnitId > 0
                              ? "원본 문제(MariaDB → KG → 캐시)를 편집합니다"
                              : "원본 문제(question_units) ID가 없어 편집할 수 없습니다."
                          }
                          onClick={() => setEditingItem(item)}
                          className="text-[11px] font-semibold text-amber-300 hover:text-amber-200 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                        >
                          수정
                        </button>
                        {hasSolution && (
                          <button
                            type="button"
                            data-testid={`p2u-solution-toggle-${item.problemId}`}
                            onClick={() =>
                              setOpenSolutions((prev) => ({ ...prev, [item.problemId]: !prev[item.problemId] }))
                            }
                            className="text-[11px] font-semibold text-sky-300 hover:text-sky-200 cursor-pointer"
                          >
                            {solOpen ? "해답 접기" : "해답 펼치기"}
                          </button>
                        )}
                      </div>
                    </div>
                    <div data-testid={`p2u-problem-body-${item.problemId}`} className="text-xs text-gray-100">
                      <MathView text={bodyText} html={isHtmlText(bodyText)} className={HTML_CLASS} />
                    </div>
                    {solOpen && (
                      <div
                        data-testid={`p2u-solution-body-${item.problemId}`}
                        className="space-y-2 border-t border-white/10 pt-2 text-xs text-gray-200"
                      >
                        {item.answerHtml?.trim() && (
                          <div>
                            <div className="text-[10px] font-bold text-emerald-300">정답</div>
                            <MathView
                              text={item.answerHtml}
                              html={isHtmlText(item.answerHtml)}
                              className={HTML_CLASS}
                            />
                          </div>
                        )}
                        {item.solutionHtml?.trim() && (
                          <div>
                            <div className="text-[10px] font-bold text-amber-300">풀이</div>
                            <MathView
                              text={item.solutionHtml}
                              html={isHtmlText(item.solutionHtml)}
                              className={HTML_CLASS}
                            />
                          </div>
                        )}
                      </div>
                    )}
                    <div className="text-[11px] text-gray-400">
                      현재: {item.currentUnitIds.length ? item.currentUnitIds.map(formatUnit).join(", ") : "(없음)"} → 제안:{" "}
                      <strong className="text-amber-300">{formatUnit(item.proposedUnitId)}</strong>
                      {item.reason && <span> — {item.reason}</span>}
                    </div>
                    {tab === "approved" && isUnassigned(item) && (
                      <div
                        data-testid={`p2u-assign-row-${item.problemId}`}
                        className="flex flex-wrap items-center gap-2 pt-1"
                      >
                        <span className="px-1.5 py-0.5 rounded bg-amber-500/15 border border-amber-500/40 text-amber-200 text-[10px] font-semibold">
                          단원 미할당
                        </span>
                        <UnitCascadingSelect
                          problemId={item.problemId}
                          value={
                            overrides[item.problemId] ??
                            (() => {
                              const eu = item.overrideUnitId ?? item.proposedUnitId;
                              return eu && (eu === OUT_OF_CURRICULUM || unitIndex.has(eu)) ? eu : "";
                            })()
                          }
                          tracks={tracks}
                          unitIndex={unitIndex}
                          onChange={(nextUnitId) =>
                            setOverrides((prev) => ({ ...prev, [item.problemId]: nextUnitId }))
                          }
                        />
                        <button
                          type="button"
                          data-testid={`p2u-assign-${item.problemId}`}
                          disabled={busy}
                          onClick={() => handleAssignUnit(item)}
                          className="px-2 py-0.5 rounded bg-emerald-500/20 border border-emerald-500/40 text-emerald-200 hover:bg-emerald-500/30 text-[11px] font-semibold"
                        >
                          단원 할당
                        </button>
                      </div>
                    )}
                    {tab !== "approved" && (
                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        <UnitCascadingSelect
                          problemId={item.problemId}
                          value={selectedUnit}
                          tracks={tracks}
                          unitIndex={unitIndex}
                          onChange={(nextUnitId) =>
                            setOverrides((prev) => ({ ...prev, [item.problemId]: nextUnitId }))
                          }
                        />
                        <button
                          type="button"
                          data-testid={`p2u-approve-${item.problemId}`}
                          disabled={busy}
                          onClick={() => handleSingleDecide(item, "approved")}
                          className="px-2 py-0.5 rounded bg-emerald-500/20 border border-emerald-500/40 text-emerald-200 hover:bg-emerald-500/30 text-[11px] font-semibold"
                        >
                          승인
                        </button>
                        <button
                          type="button"
                          data-testid={`p2u-reject-${item.problemId}`}
                          disabled={busy}
                          onClick={() => handleSingleDecide(item, "rejected")}
                          className="px-2 py-0.5 rounded bg-red-500/15 border border-red-500/40 text-red-200 hover:bg-red-500/25 text-[11px] font-semibold"
                        >
                          거절
                        </button>
                        {tab !== "on_hold" && (
                          <button
                            type="button"
                            data-testid={`p2u-hold-${item.problemId}`}
                            disabled={busy}
                            onClick={() => handleSingleDecide(item, "on_hold")}
                            className="px-2 py-0.5 rounded bg-amber-500/15 border border-amber-500/40 text-amber-200 hover:bg-amber-500/25 text-[11px] font-semibold"
                          >
                            보류
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
      {editingItem && (
        <UnitFormModal
          problem={{
            id: editingItem.problemId,
            legacyQuestionUnitId: editingItem.legacyQuestionUnitId,
            externalId: editingItem.externalId,
            sourceBook: editingItem.sourceBook,
            sectionType: "chapter_problem",
            sectionLabel: editingItem.sectionLabel,
            questionFormat: "서술형/단답형",
            examTag: null,
            problemNum: null,
            problemHtml: editingItem.problemHtml,
            answerHtml: editingItem.answerHtml,
            solutionHtml: editingItem.solutionHtml,
            hintHtml: null,
            relationKind: "chapter_problem",
            displayOrder: 0,
            grade: null,
            highSchoolLink: null,
            isPrimary: false,
            keyPointHtml: null,
          }}
          conceptId={null}
          onClose={() => setEditingItem(null)}
          onSaved={handleUnitSaved}
        />
      )}
    </div>
  );
}
