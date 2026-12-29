"use client";

import { useMemo, useState } from "react";
import { AlertCircle, ArrowRightLeft, ChevronRight, FolderTree, Loader2, Search, X } from "lucide-react";
import { api } from "@/lib/api";
import type { OntologyTrackId, OntologyTreeResponse } from "@/lib/mathOntology";

export interface ConceptUnitTransferResult {
  conceptId: number;
  fromUnitId: string;
  toUnitId: string;
  toUnitName: string;
  toSubjectName: string;
  toTrackId: OntologyTrackId;
  edge: string;
}

export interface ConceptUnitTransferPanelProps {
  conceptId: number;
  conceptTitle: string;
  fromUnitId: string;
  tree: OntologyTreeResponse | null;
  onCancel: () => void;
  onTransferred: (result: ConceptUnitTransferResult) => void;
}

interface FlatChapter {
  unitId: string;
  name: string;
  grade: number | null;
  conceptCount: number;
  trackId: OntologyTrackId;
  trackName: string;
  subjectId: string;
  subjectName: string;
}

type Target = {
  unitId: string;
  unitName: string;
  grade: number | null;
  trackId: OntologyTrackId;
  trackName: string;
  subjectName: string;
};

const TRACK_FILTERS: readonly { value: OntologyTrackId | "all"; label: string }[] = [
  { value: "all", label: "전체" },
  { value: "basic", label: "기본 과정" },
  { value: "high", label: "고등학교 과정" },
];

function displayName(name: string, grade: number | null | undefined): string {
  return grade != null ? `[중${grade}] ${name}` : name;
}

function isVirtual(ch: { isExtra?: boolean; unitId: string }): boolean {
  return ch.isExtra === true || ch.unitId.endsWith(":extra");
}

export function ConceptUnitTransferPanel({
  conceptId,
  conceptTitle,
  fromUnitId,
  tree,
  onCancel,
  onTransferred,
}: ConceptUnitTransferPanelProps) {
  const [activeTab, setActiveTab] = useState<"search" | "browse">("search");
  const [searchTrack, setSearchTrack] = useState<OntologyTrackId | "all">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [browseTrackId, setBrowseTrackId] = useState<OntologyTrackId | "">("");
  const [browseSubjectId, setBrowseSubjectId] = useState("");
  const [selectedTarget, setSelectedTarget] = useState<Target | null>(null);
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const flattened = useMemo<FlatChapter[]>(() => {
    if (!tree) return [];
    const items: FlatChapter[] = [];
    for (const track of tree.tracks) {
      for (const subject of track.subjects) {
        for (const ch of subject.chapters) {
          if (isVirtual(ch)) continue;
          items.push({
            unitId: ch.unitId,
            name: ch.name,
            grade: ch.grade ?? null,
            conceptCount: ch.conceptCount,
            trackId: track.id,
            trackName: track.name,
            subjectId: subject.id,
            subjectName: subject.name,
          });
        }
      }
    }
    return items;
  }, [tree]);

  const currentLocation = useMemo(
    () => flattened.find((c) => c.unitId === fromUnitId) ?? null,
    [flattened, fromUnitId]
  );

  const filtered = useMemo(() => {
    const trimmed = searchQuery.trim().toLowerCase();
    const tokens = trimmed ? trimmed.split(/\s+/).filter(Boolean) : [];
    return flattened.filter((ch) => {
      if (searchTrack !== "all" && ch.trackId !== searchTrack) return false;
      if (tokens.length === 0) return true;
      const gradeTag = ch.grade != null ? `중${ch.grade}` : "";
      const haystack = `${ch.name} ${ch.subjectName} ${ch.trackName} ${gradeTag} ${ch.unitId}`.toLowerCase();
      return tokens.every((t) => haystack.includes(t));
    });
  }, [flattened, searchTrack, searchQuery]);

  const activeTrack = useMemo(() => {
    if (!tree) return null;
    const preferred = browseTrackId || currentLocation?.trackId || "basic";
    return tree.tracks.find((t) => t.id === preferred) ?? tree.tracks[0] ?? null;
  }, [tree, browseTrackId, currentLocation]);

  const activeSubject = useMemo(() => {
    if (!activeTrack) return null;
    const preferred =
      browseSubjectId ||
      (currentLocation?.trackId === activeTrack.id ? currentLocation.subjectId : "");
    return activeTrack.subjects.find((s) => s.id === preferred) ?? activeTrack.subjects[0] ?? null;
  }, [activeTrack, browseSubjectId, currentLocation]);

  const browseChapters = (activeSubject?.chapters ?? []).filter((ch) => !isVirtual(ch));

  async function handleSubmit() {
    if (!selectedTarget || busy) return;
    if (selectedTarget.unitId === fromUnitId) {
      setSubmitError("현재 단원과 동일한 단원으로는 이전할 수 없습니다.");
      return;
    }
    const trimmedReason = reason.trim();
    setBusy(true);
    setSubmitError(null);
    try {
      const res = await api("/api/graph/concept-unit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          conceptId,
          unitId: selectedTarget.unitId,
          ...(trimmedReason ? { reason: trimmedReason } : {}),
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string; edge?: string };
      if (!res.ok) {
        setSubmitError(data.error || `개념 이전 실패 (HTTP ${res.status})`);
        return;
      }
      onTransferred({
        conceptId,
        fromUnitId,
        toUnitId: selectedTarget.unitId,
        toUnitName: selectedTarget.unitName,
        toSubjectName: selectedTarget.subjectName,
        toTrackId: selectedTarget.trackId,
        edge: typeof data.edge === "string" ? data.edge : "",
      });
    } catch {
      setSubmitError("개념 이전 실패 (네트워크 오류)");
    } finally {
      setBusy(false);
    }
  }

  const select = (t: Target) => {
    setSubmitError(null);
    setSelectedTarget(t);
  };

  const itemClass = (isCurrent: boolean, isSelected: boolean) =>
    isCurrent
      ? "opacity-45 cursor-not-allowed bg-white/[0.02]"
      : isSelected
      ? "bg-violet-500/20 ring-1 ring-inset ring-violet-400/50"
      : "hover:bg-white/[0.06] cursor-pointer";

  const tabClass = (on: boolean) =>
    `inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-semibold transition-colors ${
      on
        ? "bg-violet-500/30 text-violet-100 border border-violet-400/45"
        : "text-gray-400 hover:text-gray-200 border border-transparent"
    }`;

  return (
    <div
      data-testid={`concept-transfer-panel-${conceptId}`}
      className="rounded-xl border border-violet-500/35 bg-violet-500/[0.06] p-3 space-y-2.5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex items-center gap-1.5 min-w-0">
          <ArrowRightLeft className="w-3.5 h-3.5 text-violet-300 shrink-0" />
          <span className="text-xs font-bold text-violet-200 shrink-0">개념 이전</span>
          <span className="px-1.5 py-0.5 rounded bg-black/35 border border-violet-400/25 text-[10px] text-violet-200/90 truncate">
            {conceptTitle}
          </span>
        </div>
        <div className="inline-flex items-center gap-1.5 shrink-0">
          <div
            role="tablist"
            aria-label="이전 대상 단원 선택 방식"
            className="inline-flex items-center rounded-lg bg-black/40 border border-white/10 p-0.5"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "search"}
              data-testid={`concept-transfer-tab-search-${conceptId}`}
              onClick={() => setActiveTab("search")}
              className={tabClass(activeTab === "search")}
            >
              <Search className="w-3 h-3 shrink-0" />
              <span>단원 검색</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "browse"}
              data-testid={`concept-transfer-tab-browse-${conceptId}`}
              onClick={() => setActiveTab("browse")}
              className={tabClass(activeTab === "browse")}
            >
              <FolderTree className="w-3 h-3 shrink-0" />
              <span>단원 탐색</span>
            </button>
          </div>
          <button
            type="button"
            disabled={busy}
            aria-label="개념 이전 닫기"
            data-testid={`concept-transfer-close-${conceptId}`}
            onClick={onCancel}
            className="p-1 rounded-md text-violet-200/70 hover:text-white hover:bg-white/10 disabled:opacity-50 transition-colors"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {!tree ? (
        <div className="py-3 text-center text-[11px] text-gray-400">단원 트리를 불러오는 중…</div>
      ) : (
        <>
          {activeTab === "search" && (
            <div className="space-y-2">
              <div role="radiogroup" aria-label="이전 대상 과정 필터" className="flex flex-wrap items-center gap-1">
                {TRACK_FILTERS.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    data-testid={`concept-transfer-track-${opt.value}-${conceptId}`}
                    onClick={() => setSearchTrack(opt.value)}
                    className={`px-2 py-0.5 rounded-md text-[10px] font-semibold border transition-colors ${
                      searchTrack === opt.value
                        ? "bg-violet-500/25 border-violet-400/50 text-violet-100"
                        : "border-white/10 bg-black/25 text-gray-400 hover:text-gray-200 hover:bg-white/5"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-gray-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  data-testid={`concept-transfer-search-input-${conceptId}`}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="이전할 대상 단원 검색... (예: 이차방정식, 도형)"
                  className="w-full pl-8 pr-2 py-1.5 rounded-lg bg-black/45 border border-white/15 text-xs text-gray-100 placeholder:text-gray-500 focus:border-violet-400/60 focus:outline-none"
                />
              </div>
              <div className="rounded-lg border border-white/10 bg-black/40 max-h-48 overflow-y-auto divide-y divide-white/5">
                {filtered.length === 0 ? (
                  <div className="py-4 text-center text-[11px] text-gray-400">표시할 단원이 없습니다.</div>
                ) : (
                  filtered.map((ch) => {
                    const isCurrent = ch.unitId === fromUnitId;
                    return (
                      <button
                        key={`${ch.trackId}-${ch.subjectId}-${ch.unitId}`}
                        type="button"
                        disabled={isCurrent}
                        data-testid={`concept-transfer-target-${ch.unitId}`}
                        onClick={() =>
                          select({
                            unitId: ch.unitId,
                            unitName: ch.name,
                            grade: ch.grade,
                            trackId: ch.trackId,
                            trackName: ch.trackName,
                            subjectName: ch.subjectName,
                          })
                        }
                        className={`w-full text-left px-2.5 py-2 transition-colors space-y-0.5 ${itemClass(
                          isCurrent,
                          selectedTarget?.unitId === ch.unitId
                        )}`}
                      >
                        <div className="flex items-center gap-1 text-[10px] text-gray-400 truncate">
                          <span className={ch.trackId === "basic" ? "text-sky-300" : "text-orange-300"}>
                            {ch.trackName}
                          </span>
                          <ChevronRight className="w-2.5 h-2.5 shrink-0 text-gray-600" />
                          <span className="truncate">{ch.subjectName}</span>
                        </div>
                        <div className="text-xs font-bold text-white truncate">
                          {displayName(ch.name, ch.grade)}
                          {isCurrent && (
                            <span className="ml-1.5 text-[10px] font-medium text-gray-400">(현재 단원)</span>
                          )}
                        </div>
                      </button>
                    );
                  })
                )}
              </div>
            </div>
          )}

          {activeTab === "browse" && (
            <div className="space-y-2">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                <select
                  aria-label="과정 선택"
                  data-testid={`concept-transfer-browse-track-${conceptId}`}
                  value={activeTrack?.id ?? "basic"}
                  onChange={(e) => {
                    setBrowseTrackId(e.target.value as OntologyTrackId);
                    setBrowseSubjectId("");
                  }}
                  className="rounded-lg border border-white/15 bg-black/50 px-2 py-1.5 text-[11px] text-gray-100 focus:border-violet-400/60 focus:outline-none"
                >
                  {tree.tracks.map((t) => (
                    <option key={t.id} value={t.id} className="bg-[#0f1523]">
                      {t.name}
                    </option>
                  ))}
                </select>
                <select
                  aria-label="과목 선택"
                  data-testid={`concept-transfer-browse-subject-${conceptId}`}
                  value={activeSubject?.id ?? ""}
                  onChange={(e) => setBrowseSubjectId(e.target.value)}
                  className="rounded-lg border border-white/15 bg-black/50 px-2 py-1.5 text-[11px] text-gray-100 focus:border-violet-400/60 focus:outline-none"
                >
                  {(activeTrack?.subjects ?? []).map((s) => (
                    <option key={s.id} value={s.id} className="bg-[#0f1523]">
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="rounded-lg border border-white/10 bg-black/40 max-h-48 overflow-y-auto divide-y divide-white/5">
                {browseChapters.length === 0 ? (
                  <div className="py-4 text-center text-[11px] text-gray-400">이 과목에 등록된 단원이 없습니다.</div>
                ) : (
                  browseChapters.map((ch) => {
                    const isCurrent = ch.unitId === fromUnitId;
                    return (
                      <button
                        key={ch.unitId}
                        type="button"
                        disabled={isCurrent}
                        data-testid={`concept-transfer-browse-target-${ch.unitId}`}
                        onClick={() =>
                          select({
                            unitId: ch.unitId,
                            unitName: ch.name,
                            grade: ch.grade ?? null,
                            trackId: activeTrack?.id ?? "basic",
                            trackName: activeTrack?.name ?? "",
                            subjectName: activeSubject?.name ?? "",
                          })
                        }
                        className={`w-full text-left px-2.5 py-2 transition-colors space-y-0.5 ${itemClass(
                          isCurrent,
                          selectedTarget?.unitId === ch.unitId
                        )}`}
                      >
                        <div className="flex items-center gap-1 text-[10px] text-gray-400 truncate">
                          <span>{activeTrack?.name}</span>
                          <ChevronRight className="w-2.5 h-2.5 shrink-0 text-gray-600" />
                          <span className="truncate">{activeSubject?.name}</span>
                        </div>
                        <div className="text-xs font-bold text-white truncate">
                          {displayName(ch.name, ch.grade)}
                          {isCurrent && (
                            <span className="ml-1.5 text-[10px] font-medium text-gray-400">(현재 단원)</span>
                          )}
                        </div>
                      </button>
                    );
                  })
                )}
              </div>
            </div>
          )}
        </>
      )}

      {selectedTarget && (
        <div
          data-testid={`concept-transfer-selected-${conceptId}`}
          className="flex items-center justify-between gap-2 rounded-lg border border-violet-400/45 bg-violet-500/15 px-2.5 py-1.5 text-[11px]"
        >
          <div className="min-w-0 flex-1 truncate">
            <span className="font-semibold text-violet-300 mr-1">이전 대상:</span>
            <span className="text-gray-300 mr-1">
              [{selectedTarget.trackName} › {selectedTarget.subjectName}]
            </span>
            <span className="font-bold text-white">{displayName(selectedTarget.unitName, selectedTarget.grade)}</span>
          </div>
          <button
            type="button"
            disabled={busy}
            aria-label="선택한 대상 단원 해제"
            onClick={() => setSelectedTarget(null)}
            className="shrink-0 p-0.5 rounded text-violet-200/80 hover:text-white hover:bg-white/10 disabled:opacity-50"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      <input
        type="text"
        data-testid={`concept-transfer-reason-${conceptId}`}
        value={reason}
        onChange={(e) => setReason(e.target.value)}
        maxLength={500}
        disabled={busy}
        placeholder="이전 사유 (선택)"
        className="w-full rounded-lg border border-white/15 bg-black/45 px-2.5 py-1.5 text-xs text-gray-100 placeholder:text-gray-500 focus:border-violet-400/60 focus:outline-none disabled:opacity-50"
      />

      {submitError && (
        <div
          data-testid={`concept-transfer-error-${conceptId}`}
          className="rounded-lg border border-red-500/35 bg-red-500/10 px-2.5 py-1.5 text-[11px] text-red-300 flex items-center gap-1.5"
        >
          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
          <span>{submitError}</span>
        </div>
      )}

      <div className="flex items-center justify-end gap-1.5">
        <button
          type="button"
          data-testid={`concept-transfer-cancel-${conceptId}`}
          disabled={busy}
          onClick={onCancel}
          className="px-2.5 py-1 rounded-lg border border-white/15 text-[11px] text-gray-300 hover:bg-white/10 disabled:opacity-50 transition-colors"
        >
          취소
        </button>
        <button
          type="button"
          data-testid={`concept-transfer-submit-${conceptId}`}
          disabled={!selectedTarget || busy}
          onClick={() => void handleSubmit()}
          className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-violet-500 text-[11px] font-semibold text-white hover:bg-violet-400 disabled:opacity-45 disabled:cursor-not-allowed transition-colors"
        >
          {busy ? <Loader2 className="w-3 h-3 animate-spin" /> : <ArrowRightLeft className="w-3 h-3" />}
          <span>{busy ? "이전 중…" : "개념 이전"}</span>
        </button>
      </div>
    </div>
  );
}

export default ConceptUnitTransferPanel;
