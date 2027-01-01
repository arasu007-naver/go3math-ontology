"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { api } from "@/lib/api";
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

type TabKey = "needs_review" | "auto_ready" | "approved";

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
  const [tab, setTab] = useState<TabKey>("needs_review");
  const [loading, setLoading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [summary, setSummary] = useState<ReviewSummaryDTO | null>(null);
  const [items, setItems] = useState<ReviewItemDTO[]>([]);
  const [tracks, setTracks] = useState<TreeTrack[]>([]);
  const [overrides, setOverrides] = useState<Record<number, string>>({});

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

  const loadReviews = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const qs = new URLSearchParams();
      if (subject !== "ALL") qs.set("subject", subject);
      if (tab === "approved") {
        qs.set("status", "approved");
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
  }, [subject, tab]);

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
        body: JSON.stringify({ mode: "bulk_auto_ready", subjectPrefix: subject }),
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

  const handleSingleDecide = async (item: ReviewItemDTO, status: "approved" | "rejected") => {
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

  const handleApply = async () => {
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const res = await api("/api/p2u/apply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ subjectPrefix: subject, dryRun: false }),
      });
      const data = (await res.json().catch(() => ({}))) as Partial<ApplySummary> & { error?: string };
      if (!res.ok) {
        setError(data.error || `DB 반영 실패 (HTTP ${res.status})`);
        return;
      }
      const conflictCount = data.skipped?.conflict?.length ?? 0;
      setMessage(
        `DB 반영 완료: 이동 ${data.moved ?? 0} · 병합 ${data.merged ?? 0} · 과정외 ${data.outOfCurriculum ?? 0}` +
          (conflictCount > 0 ? ` · 수동 보호 스킵 ${conflictCount}` : "")
      );
      await loadReviews();
    } finally {
      setBusy(false);
    }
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
            검수필요 {summary.pendingNeedsReview} · 자동후보 {summary.pendingAutoReady} · 승인됨 {summary.approved} · 반영완료 {summary.applied}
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
              onChange={(e) => setSubject(e.target.value)}
              className="rounded-lg border border-white/15 bg-black/40 px-2 py-1 text-xs text-gray-200"
            >
              {SUBJECT_FILTERS.map((f) => (
                <option key={f.value} value={f.value}>
                  {f.label}
                </option>
              ))}
            </select>

            {(
              [
                ["needs_review", `검수 필요 (${summary?.pendingNeedsReview ?? 0})`],
                ["auto_ready", `자동 승인 후보 (${summary?.pendingAutoReady ?? 0})`],
                ["approved", `승인됨 (${summary?.approved ?? 0})`],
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
                disabled={busy}
                onClick={handleApply}
                className="px-2.5 py-1 rounded-lg text-xs font-semibold border border-amber-400/50 bg-amber-500/15 text-amber-200 hover:bg-amber-500/25 disabled:opacity-50"
              >
                승인분 DB 반영
              </button>
            </div>
          </div>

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
                    </div>
                    <p className="text-gray-200 line-clamp-2">{item.problemSnippet}</p>
                    <div className="text-[11px] text-gray-400">
                      현재: {item.currentUnitIds.length ? item.currentUnitIds.map(formatUnit).join(", ") : "(없음)"} → 제안:{" "}
                      <strong className="text-amber-300">{formatUnit(item.proposedUnitId)}</strong>
                      {item.reason && <span> — {item.reason}</span>}
                    </div>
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
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
