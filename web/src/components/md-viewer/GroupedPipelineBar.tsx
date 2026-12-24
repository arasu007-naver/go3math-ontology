"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  Check,
  ExternalLink,
  FolderKanban,
  FolderOpen,
  Loader2,
  Play,
  Save,
  Square,
  X,
} from "lucide-react";
import {
  parseGroupedMd,
  type EpisodeStepStatus,
  type GroupedPipelineView,
} from "@/lib/md2cartoon/groupedPipeline";
import { pickLocalMdFileWithHandle, type WritableFileHandle } from "@/lib/localFileAccess";

type GroupedFileInfo = {
  name: string;
  docTitle: string;
  sizeBytes: number;
  episodeCount: number;
  questionCount: number;
  updatedAt: string;
};

interface GroupedPipelineBarProps {
  mdContent: string;
  loadedFileName: string;
  activeGroupedName: string | null;
  onSelectGroupedFile: (
    fileName: string,
    content: string,
    isWorkspaceFile: boolean,
    fileHandle?: WritableFileHandle | null,
  ) => void;
  onNotify: (message: string, type?: "success" | "error" | "info") => void;
}

const STEP_LABEL: Record<EpisodeStepStatus, string> = {
  pending: "대기",
  scripting: "스크립트 작성 중",
  storyboard: "스토리보드 생성 중",
  rendering: "렌더·합성 중",
  publishing: "게시 중",
  done: "완료",
  failed: "실패",
  skipped: "건너뜀",
};

const STEP_BADGE: Record<EpisodeStepStatus, string> = {
  pending: "bg-white/5 text-gray-400 border-white/10",
  scripting: "bg-sky-500/15 text-sky-300 border-sky-500/30",
  storyboard: "bg-indigo-500/15 text-indigo-300 border-indigo-500/30",
  rendering: "bg-amber-500/15 text-amber-300 border-amber-500/30",
  publishing: "bg-violet-500/15 text-violet-300 border-violet-500/30",
  done: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
  failed: "bg-red-500/15 text-red-300 border-red-500/30",
  skipped: "bg-gray-500/15 text-gray-400 border-gray-500/30",
};

export default function GroupedPipelineBar({
  mdContent,
  loadedFileName,
  activeGroupedName,
  onSelectGroupedFile,
  onNotify,
}: GroupedPipelineBarProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [files, setFiles] = useState<GroupedFileInfo[]>([]);
  const [filesLoading, setFilesLoading] = useState(false);
  const [loadingFile, setLoadingFile] = useState<string | null>(null);
  const [savingGrouped, setSavingGrouped] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [autoPublish, setAutoPublish] = useState(true);
  const [starting, setStarting] = useState(false);
  const [pipeline, setPipeline] = useState<GroupedPipelineView | null>(null);

  const localInputRef = useRef<HTMLInputElement>(null);

  const parsed = useMemo(
    () => parseGroupedMd(mdContent, loadedFileName || "grouped.md"),
    [mdContent, loadedFileName],
  );
  const episodes = parsed.episodes;

  const fetchGroupedList = async () => {
    setFilesLoading(true);
    try {
      const res = await fetch("/api/md-viewer/grouped-files");
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = (await res.json()) as { files?: GroupedFileInfo[] };
      setFiles(data.files ?? []);
    } catch {
      onNotify("Grouped 파일 목록을 불러오지 못했습니다.", "error");
    } finally {
      setFilesLoading(false);
    }
  };

  const handleOpenFileDialog = async () => {
    const picked = await pickLocalMdFileWithHandle();
    if (picked === "cancelled") return;
    if (picked) {
      const info = parseGroupedMd(picked.content, picked.fileName);
      onSelectGroupedFile(picked.fileName, picked.content, false, picked.handle);
      onNotify(`로컬 '${picked.fileName}' (${info.episodes.length}편 감지)을 불러왔습니다. 편집 후 '저장'으로 원본에 저장할 수 있습니다.`, "success");
      return;
    }
    localInputRef.current?.click();
  };

  const handleOpenWorkspacePicker = () => {
    setMenuOpen(true);
    void fetchGroupedList();
  };

  const handlePickWorkspaceFile = async (name: string) => {
    setLoadingFile(name);
    try {
      const res = await fetch(`/api/md-viewer/grouped-files?name=${encodeURIComponent(name)}`);
      const data = (await res.json().catch(() => ({}))) as { content?: string; episodeCount?: number; error?: string };
      if (!res.ok || typeof data.content !== "string") {
        throw new Error(data.error || `HTTP ${res.status}`);
      }
      onSelectGroupedFile(name, data.content, true);
      setMenuOpen(false);
      onNotify(`'${name}' (${data.episodeCount ?? 0}편)을 불러왔습니다. 원문편집기에서 수정할 수 있습니다.`, "success");
    } catch (e) {
      onNotify(`Grouped 파일 로드 실패: ${e instanceof Error ? e.message : String(e)}`, "error");
    } finally {
      setLoadingFile(null);
    }
  };

  const handleLocalFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result ?? "");
      const info = parseGroupedMd(text, f.name);
      onSelectGroupedFile(f.name, text, false, null);
      setMenuOpen(false);
      onNotify(`로컬 '${f.name}' (${info.episodes.length}편 감지)을 불러왔습니다.`, "success");
    };
    reader.readAsText(f, "utf-8");
    e.target.value = "";
  };

  const handleSaveWorkspaceGrouped = async () => {
    if (!activeGroupedName) return;
    setSavingGrouped(true);
    try {
      const res = await fetch("/api/md-viewer/grouped-files", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: activeGroupedName, content: mdContent }),
      });
      const data = (await res.json().catch(() => ({}))) as { episodeCount?: number; error?: string };
      if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
      onNotify(`'${activeGroupedName}' 저장 완료 (${data.episodeCount ?? episodes.length}편).`, "success");
    } catch (e) {
      onNotify(`저장 실패: ${e instanceof Error ? e.message : String(e)}`, "error");
    } finally {
      setSavingGrouped(false);
    }
  };

  const handleOpenPipelineModal = () => {
    if (episodes.length === 0) {
      onNotify("먼저 'Grouped File 선택'으로 에피소드(### EP01. ...)가 포함된 파일을 선택하세요.", "error");
      return;
    }
    if (!pipeline || !pipeline.running) {
      setSelectedIds(new Set(episodes.map((e) => e.id)));
      setPipeline(null);
    }
    setModalOpen(true);
  };

  // 파이프라인 실행 중 상태 폴링
  useEffect(() => {
    if (!pipeline?.running) return;
    const id = pipeline.pipelineId;
    const timer = setInterval(async () => {
      try {
        const res = await fetch(`/api/md2cartoon/grouped-pipeline?id=${encodeURIComponent(id)}`);
        if (!res.ok) return;
        const data = (await res.json()) as { pipeline?: GroupedPipelineView };
        if (data.pipeline) {
          setPipeline(data.pipeline);
          if (!data.pipeline.running) {
            onNotify(
              `파이프라인 종료: 완료 ${data.pipeline.completed}/${data.pipeline.total}편` +
                (data.pipeline.failed > 0 ? ` (실패 ${data.pipeline.failed}편)` : ""),
              data.pipeline.failed > 0 ? "info" : "success",
            );
          }
        }
      } catch {
        // 다음 폴링에서 재시도
      }
    }, 2000);
    return () => clearInterval(timer);
  }, [pipeline?.pipelineId, pipeline?.running, onNotify]);

  const handleStartPipeline = async () => {
    const ids = episodes.filter((e) => selectedIds.has(e.id)).map((e) => e.id);
    if (ids.length === 0) {
      onNotify("최소 1개 이상의 에피소드를 선택하세요.", "error");
      return;
    }
    setStarting(true);
    try {
      const res = await fetch("/api/md2cartoon/grouped-pipeline", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fileName: loadedFileName || activeGroupedName || "grouped.md",
          md: mdContent,
          episodeIds: ids,
          autoPublish,
          kind: "concept",
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { pipeline?: GroupedPipelineView; error?: string };
      if (!res.ok || !data.pipeline) {
        throw new Error(data.error || `HTTP ${res.status}`);
      }
      setPipeline(data.pipeline);
      onNotify(`${ids.length}편 자동 만화 생성 파이프라인을 시작했습니다.`, "success");
    } catch (e) {
      onNotify(`파이프라인 시작 실패: ${e instanceof Error ? e.message : String(e)}`, "error");
    } finally {
      setStarting(false);
    }
  };

  const handleCancelPipeline = async () => {
    if (!pipeline?.running) return;
    try {
      const res = await fetch(`/api/md2cartoon/grouped-pipeline?id=${encodeURIComponent(pipeline.pipelineId)}`, {
        method: "DELETE",
      });
      const data = (await res.json().catch(() => ({}))) as { pipeline?: GroupedPipelineView };
      if (data.pipeline) setPipeline(data.pipeline);
      onNotify("현재 에피소드 처리 후 파이프라인을 중단합니다.", "info");
    } catch {
      onNotify("중단 요청에 실패했습니다.", "error");
    }
  };

  const toggleEpisode = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  return (
    <>
      <section
        data-testid="grouped-pipeline-bar"
        className="glass p-3 rounded-2xl border border-indigo-500/25 bg-indigo-950/20 flex flex-wrap items-center gap-2.5 shrink-0 shadow-lg"
      >
        <input
          ref={localInputRef}
          type="file"
          accept=".md,.markdown,.txt,text/markdown,text/plain"
          onChange={handleLocalFileChange}
          className="hidden"
        />

        {/* Grouped File 선택 버튼 — 클릭 시 즉시 OS 파일 선택 창 열기 */}
        <button
          type="button"
          data-testid="btn-select-grouped-file"
          onClick={handleOpenFileDialog}
          className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-indigo-500 to-violet-500 hover:from-indigo-600 hover:to-violet-600 active:scale-95 text-white font-bold text-xs rounded-xl shadow-md shadow-indigo-500/20 transition-all cursor-pointer select-none"
          title="로컬 컴퓨터에서 grouped.md 파일을 선택하여 원문편집기에 로드합니다."
        >
          <FolderOpen className="w-4 h-4" />
          <span>Grouped File 선택</span>
        </button>

        {/* 저장소(docs/ontology/qa-groups) 바로 선택 모달 버튼 */}
        <button
          type="button"
          data-testid="btn-open-grouped-list"
          onClick={handleOpenWorkspacePicker}
          className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-indigo-400/30 bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-200 font-semibold text-xs transition-all cursor-pointer select-none"
          title="docs/ontology/qa-groups/에 생성된 과목별 grouped.md 파일 목록에서 바로 선택합니다."
        >
          <FolderKanban className="w-3.5 h-3.5" />
          <span>과목 목록</span>
        </button>

        {/* Pipeline 시작 버튼 */}
        <button
          type="button"
          data-testid="btn-start-pipeline"
          disabled={episodes.length === 0}
          onClick={handleOpenPipelineModal}
          className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed text-white font-bold text-xs rounded-xl shadow-md shadow-emerald-500/20 transition-all cursor-pointer select-none"
          title="선택한 Grouped File의 에피소드들을 개선된 개념 만화 프롬프트로 스크립트 작성·만화 생성·게시까지 자동 실행합니다."
        >
          {pipeline?.running ? <Loader2 className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
          <span>{pipeline?.running ? `Pipeline 실행 중 (${pipeline.completed}/${pipeline.total})` : "Pipeline 시작"}</span>
        </button>

        {/* 감지된 에피소드 상태 뱃지 */}
        {episodes.length > 0 ? (
          <div className="flex items-center gap-2 text-xs text-indigo-200 bg-indigo-500/10 border border-indigo-500/30 rounded-lg px-3 py-1.5">
            <span className="font-mono font-semibold">{activeGroupedName || loadedFileName}</span>
            <span className="text-indigo-300">· {episodes.length}편 감지 (원문편집기 수정 반영)</span>
          </div>
        ) : (
          <span className="text-xs text-gray-400">
            Grouped File을 선택하면 원문편집기에서 편집 후 만화 자동 생성·게시 파이프라인을 실행할 수 있습니다.
          </span>
        )}

        {/* 워크스페이스 grouped 파일일 때 바로 저장 버튼 */}
        {activeGroupedName && (
          <button
            type="button"
            disabled={savingGrouped}
            onClick={() => void handleSaveWorkspaceGrouped()}
            className="ml-auto flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-indigo-400/30 bg-indigo-500/10 hover:bg-indigo-500/20 text-xs text-indigo-200 font-medium disabled:opacity-40"
            title="원문편집기에서 수정한 내용을 docs/ontology/qa-groups/ 파일에 저장합니다."
          >
            {savingGrouped ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
            <span>Grouped 저장</span>
          </button>
        )}
      </section>

      {/* 과목별 grouped.md 빠른 선택 모달 */}
      {menuOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
          onClick={() => setMenuOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Grouped 파일 목록 선택"
            className="glass rounded-2xl border border-white/15 bg-[#0f1524] shadow-2xl w-full max-w-md overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-4 py-3 border-b border-white/10 flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-bold text-white">
                <FolderKanban className="w-4 h-4 text-indigo-400" />
                <span>docs/ontology/qa-groups/ 파일 선택</span>
              </div>
              <button
                type="button"
                aria-label="닫기"
                onClick={() => setMenuOpen(false)}
                className="p-1 rounded-lg hover:bg-white/10 text-gray-300"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="max-h-80 overflow-y-auto divide-y divide-white/5">
              {filesLoading && (
                <div className="px-4 py-6 flex items-center justify-center gap-2 text-xs text-gray-400">
                  <Loader2 className="w-4 h-4 animate-spin text-indigo-400" />
                  <span>목록을 불러오는 중…</span>
                </div>
              )}
              {!filesLoading && files.length === 0 && (
                <div className="px-4 py-6 text-xs text-gray-400 text-center">
                  생성된 *-grouped.md 파일이 없습니다.
                </div>
              )}
              {files.map((f) => (
                <button
                  key={f.name}
                  type="button"
                  disabled={loadingFile === f.name}
                  onClick={() => void handlePickWorkspaceFile(f.name)}
                  className="w-full text-left px-4 py-3 hover:bg-indigo-500/15 transition-colors flex items-center justify-between gap-2 text-xs"
                >
                  <div className="min-w-0">
                    <div className="font-semibold text-gray-100 truncate">{f.name}</div>
                    <div className="text-[11px] text-gray-400 mt-0.5">
                      {f.episodeCount}편 · {f.questionCount}문항
                    </div>
                  </div>
                  {loadingFile === f.name ? (
                    <Loader2 className="w-4 h-4 animate-spin text-indigo-400 shrink-0" />
                  ) : activeGroupedName === f.name ? (
                    <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                  ) : null}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 파이프라인 실행 & 진행 상태 모달 */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
          onClick={() => setModalOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Grouped 만화 생성 파이프라인"
            className="glass rounded-2xl border border-white/15 bg-[#0f1524] shadow-2xl w-full max-w-3xl max-h-[85vh] flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-3.5 border-b border-white/10 flex items-center justify-between">
              <div>
                <h2 className="text-sm font-bold text-white">Grouped 만화 자동화 파이프라인</h2>
                <p className="text-[11px] text-gray-400 mt-0.5">
                  개선된 개념 만화 프롬프트(손글씨체·다양한 말풍선) → 스크립트 → 스토리보드 → 렌더·합성 → 자동 게시
                </p>
              </div>
              <button
                type="button"
                aria-label="닫기"
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-lg hover:bg-white/10 text-gray-300"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {!pipeline ? (
              <>
                <div className="px-5 py-3 border-b border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2">
                    <span className="text-gray-300 font-semibold">
                      에피소드 선택 ({selectedIds.size}/{episodes.length}편)
                    </span>
                    <button
                      type="button"
                      onClick={() => setSelectedIds(new Set(episodes.map((e) => e.id)))}
                      className="px-2 py-0.5 rounded border border-white/15 hover:bg-white/10 text-gray-300"
                    >
                      전체 선택
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedIds(new Set(episodes.slice(0, 3).map((e) => e.id)))}
                      className="px-2 py-0.5 rounded border border-white/15 hover:bg-white/10 text-gray-300"
                    >
                      처음 3편만
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedIds(new Set())}
                      className="px-2 py-0.5 rounded border border-white/15 hover:bg-white/10 text-gray-400"
                    >
                      선택 해제
                    </button>
                  </div>
                  <label className="flex items-center gap-1.5 text-gray-200 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={autoPublish}
                      onChange={(e) => setAutoPublish(e.target.checked)}
                    />
                    <span>생성 완료 시 자동 게시</span>
                  </label>
                </div>

                <div className="flex-1 min-h-0 overflow-y-auto px-5 py-3 space-y-1.5">
                  {episodes.map((ep) => {
                    const checked = selectedIds.has(ep.id);
                    return (
                      <label
                        key={ep.id}
                        className={`flex items-center gap-3 px-3 py-2 rounded-xl border text-xs cursor-pointer transition-colors ${
                          checked
                            ? "border-emerald-500/40 bg-emerald-500/10"
                            : "border-white/10 bg-white/[0.02] hover:bg-white/5"
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleEpisode(ep.id)}
                        />
                        <span className="font-mono font-bold text-emerald-400 shrink-0">{ep.id}</span>
                        <div className="min-w-0 flex-1">
                          <div className="font-semibold text-gray-100 truncate">{ep.title}</div>
                          <div className="text-[11px] text-gray-400 truncate">
                            {ep.section} · {ep.questionCount}문항 · {ep.charCount.toLocaleString()}자
                          </div>
                        </div>
                      </label>
                    );
                  })}
                </div>

                <div className="px-5 py-3.5 border-t border-white/10 flex items-center justify-end gap-2 bg-white/[0.02]">
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="px-3.5 py-1.5 rounded-lg border border-white/15 hover:bg-white/10 text-xs text-gray-300"
                  >
                    취소
                  </button>
                  <button
                    type="button"
                    disabled={starting || selectedIds.size === 0}
                    onClick={() => void handleStartPipeline()}
                    className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-600 disabled:opacity-40 text-xs font-bold text-white"
                  >
                    {starting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Play className="w-3.5 h-3.5" />}
                    <span>{selectedIds.size}편 파이프라인 실행</span>
                  </button>
                </div>
              </>
            ) : (
              <>
                <div className="px-5 py-3 border-b border-white/10 space-y-2 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-white">
                        진행: {pipeline.completed}/{pipeline.total}편 완료
                      </span>
                      {pipeline.failed > 0 && (
                        <span className="text-red-400 font-semibold">실패 {pipeline.failed}편</span>
                      )}
                      <span className="text-gray-400 font-mono">
                        누적 비용 ${pipeline.totalCostUsd.toFixed(3)}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      {pipeline.running && (
                        <button
                          type="button"
                          onClick={() => void handleCancelPipeline()}
                          className="flex items-center gap-1 px-2.5 py-1 rounded-lg border border-red-500/40 bg-red-500/15 hover:bg-red-500/25 text-red-200 font-semibold"
                        >
                          <Square className="w-3 h-3" />
                          <span>중단</span>
                        </button>
                      )}
                      {!pipeline.running && (
                        <button
                          type="button"
                          onClick={() => setPipeline(null)}
                          className="px-2.5 py-1 rounded-lg border border-white/15 hover:bg-white/10 text-gray-200"
                        >
                          새 실행 설정
                        </button>
                      )}
                    </div>
                  </div>
                  <div className="w-full h-2 rounded-full bg-white/10 overflow-hidden">
                    <div
                      className="h-full bg-emerald-500 transition-all duration-300"
                      style={{
                        width: `${Math.round(((pipeline.completed + pipeline.failed) / Math.max(1, pipeline.total)) * 100)}%`,
                      }}
                    />
                  </div>
                </div>

                <div className="flex-1 min-h-0 overflow-y-auto px-5 py-3 space-y-1.5">
                  {pipeline.episodes.map((ep) => (
                    <div
                      key={ep.id}
                      className="px-3 py-2 rounded-xl border border-white/10 bg-white/[0.02] flex items-center justify-between gap-3 text-xs"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-bold text-indigo-300">{ep.id}</span>
                          <span className="font-semibold text-gray-100 truncate">{ep.title}</span>
                        </div>
                        {ep.error && (
                          <div className="text-[11px] text-red-400 mt-0.5 break-all">{ep.error}</div>
                        )}
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        {ep.cartoonId != null && (
                          <Link
                            href="/cartoon-views"
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md border border-emerald-500/40 bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25 text-[11px] font-medium"
                          >
                            <span>게시 #{ep.cartoonId}</span>
                            <ExternalLink className="w-3 h-3" />
                          </Link>
                        )}
                        <span className={`px-2 py-0.5 rounded-full border text-[11px] font-medium ${STEP_BADGE[ep.status]}`}>
                          {STEP_LABEL[ep.status]}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="px-5 py-3 border-t border-white/10 flex justify-end bg-white/[0.02]">
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="px-3.5 py-1.5 rounded-lg border border-white/15 hover:bg-white/10 text-xs text-gray-200"
                  >
                    닫기 (백그라운드 유지)
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
}
