"use client";

import { useRouter } from "next/navigation";
import { useState, useRef, useMemo, useEffect, useCallback, useDeferredValue } from "react";
import { Check, AlertCircle, HelpCircle, Loader2, Sparkles, FileText } from "lucide-react";
import AppHeader from "@/components/AppHeader";
import { DocListBar, DirectFilesBar, type DocEntry, type DirectEntry } from "@/components/md-viewer/DocBars";
import { MdRenderedView, MD_MOUNT_BATCH, initialMountCount } from "@/components/md-viewer/MdRender";
import { SAMPLE_MD_MATH } from "@/components/md-viewer/sampleMd";
import WebtoonResultModal, { type M2cResult } from "@/components/md2cartoon/WebtoonResultModal";
import { COMIC_KIND_LABELS, fileStem, type ComicKind } from "@/lib/comicPrompts";
import { commentaryList, stripExt } from "@/lib/toc";
import { sliceLines, splitMdChunks } from "@/lib/mdViewer";
import { canPublish, canStartWebtoon, canWriteScript, completeRange, costConfirmMessage, DEFAULT_KIND, rangeTitle, webtoonNextAction } from "@/lib/md2cartoon/uiLogic";

const DOC_PAGE_SIZE = 10;
const POLL_MS = 2000;

type Plan = { allowed: boolean; reason: string | null; mode: "mock" | "models" | "off"; panels: number; toRender: number; boards: number; estimateUsd: number; budgetUsd: number };
type JobView = { jobId: string; status: "scripting" | "ready_to_render" | "rendering" | "composing" | "done" | "failed"; plan: Plan | null; result: M2cResult | null; error: string | null };
type Toast = { message: string; type: "success" | "error" | "info" };

const STATUS_TEXT: Record<JobView["status"], string> = { scripting: "스토리보드 작성 중…", ready_to_render: "렌더 대기", rendering: "렌더 중…", composing: "합성 중…", done: "완료", failed: "실패" };
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function api<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, init);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error((data as { error?: string }).error || `HTTP ${res.status}`);
  return data as T;
}
const post = (body: unknown): RequestInit => ({ method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });

export default function Md2CartoonClient() {
  const router = useRouter();
  const [mdContent, setMdContent] = useState<string>(SAMPLE_MD_MATH);
  const [docVersion, setDocVersion] = useState(0);
  const [loadedFileName, setLoadedFileName] = useState("sample-math.md");
  const [toast, setToast] = useState<Toast | null>(null);

  const [directEntries, setDirectEntries] = useState<DirectEntry[]>([]);
  const [directLoading, setDirectLoading] = useState(true);
  const [directPage, setDirectPage] = useState(1);
  const [directTotalPages, setDirectTotalPages] = useState(0);
  const [directTotal, setDirectTotal] = useState(0);
  const [directChipLoadingKey, setDirectChipLoadingKey] = useState<string | null>(null);
  const [selectedDirectKey, setSelectedDirectKey] = useState<string | null>(null);
  const [entries, setEntries] = useState<DocEntry[]>([]);
  const [docsLoading, setDocsLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [totalItems, setTotalItems] = useState(0);
  const [chipLoadingId, setChipLoadingId] = useState<string | null>(null);
  const [selectedEntry, setSelectedEntry] = useState<DocEntry | null>(null);
  const [docKind, setDocKind] = useState<"main" | "commentary">("main");
  const [kindLoading, setKindLoading] = useState<"main" | "commentary" | null>(null);

  const [rangeMode, setRangeMode] = useState(false);
  const [anchorState, setAnchorState] = useState<{ start: number; end: number; content: string } | null>(null);
  const [cartoonTitle, setCartoonTitle] = useState("");
  const [selection, setSelection] = useState<{ md: string; from: number; to: number } | null>(null);
  const [promptKind, setPromptKind] = useState<ComicKind>(DEFAULT_KIND);
  const [script, setScript] = useState("");
  const [lastGenerated, setLastGenerated] = useState("");
  const [writing, setWriting] = useState(false);
  const [job, setJob] = useState<JobView | null>(null);
  const [webtoonBusy, setWebtoonBusy] = useState(false);
  const [resultOpen, setResultOpen] = useState(false);
  const [publishedJobId, setPublishedJobId] = useState<string | null>(null);
  const [publishing, setPublishing] = useState(false);
  const jobRef = useRef<{ jobId: string; md: string; script: string } | null>(null);
  const aliveRef = useRef(true);
  const publishGuardRef = useRef<Set<string>>(new Set());
  useEffect(() => {
    aliveRef.current = true;
    return () => {
      aliveRef.current = false;
    };
  }, []);

  const docView = useMemo(() => ({ text: mdContent, version: docVersion }), [mdContent, docVersion]);
  const deferredDoc = useDeferredValue(docView);
  const viewerText = deferredDoc.text;
  const viewerVersion = deferredDoc.version;
  const chunks = useMemo(() => splitMdChunks(viewerText), [viewerText]);
  const totalLines = chunks.length ? chunks[chunks.length - 1].endLine : 0;
  const [mountState, setMountState] = useState<{ version: number; count: number }>({ version: -1, count: 0 });
  if (mountState.version !== viewerVersion) setMountState({ version: viewerVersion, count: initialMountCount(chunks) });
  const mountedCount = mountState.version === viewerVersion ? Math.min(mountState.count, chunks.length) : 0;
  const anchor = anchorState && anchorState.content === viewerText ? anchorState : null;
  const viewerRef = useRef<HTMLDivElement>(null);

  const selChunks = useMemo(() => (selection ? splitMdChunks(selection.md) : []), [selection]);
  const selTotal = selChunks.length ? selChunks[selChunks.length - 1].endLine : 0;

  useEffect(() => {
    if (mountedCount >= chunks.length) return;
    const step = () => setMountState((st) => ({ ...st, count: Math.min(st.count + MD_MOUNT_BATCH, chunks.length) }));
    if (typeof window.requestIdleCallback === "function") {
      const id = window.requestIdleCallback(step, { timeout: 200 });
      return () => window.cancelIdleCallback(id);
    }
    const id = setTimeout(step, 16);
    return () => clearTimeout(id);
  }, [mountedCount, chunks.length]);

  useEffect(() => {
    const root = viewerRef.current;
    if (!root) return;
    root.querySelectorAll('[data-testid="md-line-number"][data-anchor]').forEach((el) => el.removeAttribute("data-anchor"));
    if (!anchor) return;
    root.querySelectorAll(`[data-testid="md-line-number"][data-line-start="${anchor.start}"][data-line-end="${anchor.end}"]`).forEach((el) => el.setAttribute("data-anchor", "true"));
  }, [anchor, mountedCount]);

  const showToast = useCallback((message: string, type: Toast["type"] = "info") => {
    setToast({ message, type });
    setTimeout(() => setToast((prev) => (prev?.message === message ? null : prev)), 3500);
  }, []);

  // 문서를 바꾸면 왼쪽 뷰어·범위 선택·선택 md 를 초기화(오른쪽 스크립트는 유지)
  const replaceDoc = (content: string) => {
    setMdContent(content);
    setDocVersion((v) => v + 1);
    setAnchorState(null);
    setSelection(null);
    setCartoonTitle("");
  };

  const loadDocPage = useCallback(
    async (page: number) => {
      setDocsLoading(true);
      try {
        const data = await api<{ entries: DocEntry[]; page: number; total: number; total_pages: number }>(`/api/docs?page=${page}&page_size=${DOC_PAGE_SIZE}`);
        setEntries(data.entries ?? []);
        setCurrentPage(data.page ?? page);
        setTotalItems(data.total ?? 0);
        setTotalPages(data.total_pages ?? 0);
      } catch {
        showToast("문서 목록을 가져오는데 실패했습니다.", "error");
      } finally {
        setDocsLoading(false);
      }
    },
    [showToast],
  );
  useEffect(() => {
    const t = setTimeout(() => void loadDocPage(1), 0);
    return () => clearTimeout(t);
  }, [loadDocPage]);

  const loadDirectPage = useCallback(
    async (page: number) => {
      setDirectLoading(true);
      try {
        const data = await api<{ entries: DirectEntry[]; page: number; total: number; total_pages: number }>(`/api/md-viewer/direct-files?page=${page}`);
        setDirectEntries(data.entries ?? []);
        setDirectPage(data.page ?? page);
        setDirectTotal(data.total ?? 0);
        setDirectTotalPages(data.total_pages ?? 0);
      } catch {
        showToast("직접 로드한 파일 목록을 가져오는데 실패했습니다.", "error");
      } finally {
        setDirectLoading(false);
      }
    },
    [showToast],
  );
  useEffect(() => {
    const t = setTimeout(() => void loadDirectPage(1), 0);
    return () => clearTimeout(t);
  }, [loadDirectPage]);

  const fetchMdText = async (mdKey: string) => {
    const res = await fetch(`/api/md-viewer/file?key=${encodeURIComponent(mdKey)}`);
    if (!res.ok) {
      const errJson = await res.json().catch(() => ({}));
      throw new Error(errJson.error || `HTTP ${res.status}`);
    }
    return res.text();
  };

  const clearSelectedEntry = () => {
    setSelectedEntry(null);
    setDocKind("main");
  };

  const handleSelectDirect = async (entry: DirectEntry) => {
    if (selectedDirectKey === entry.key) {
      setSelectedDirectKey(null);
      return;
    }
    setDirectChipLoadingKey(entry.key);
    try {
      const content = await fetchMdText(entry.key);
      replaceDoc(content);
      setLoadedFileName(entry.name);
      clearSelectedEntry();
      setSelectedDirectKey(entry.key);
      showToast(`'${entry.name}' 저장소에서 로드 완료! (${content.length.toLocaleString()} 자)`, "success");
    } catch (err) {
      showToast(`저장소 로드 오류: ${err instanceof Error ? err.message : "알 수 없는 오류"}`, "error");
    } finally {
      setDirectChipLoadingKey(null);
    }
  };

  const loadEntryDoc = async (entry: DocEntry, kind: "main" | "commentary") => {
    const mainStem = entry.main_stem || entry.name;
    let stem = mainStem;
    if (kind === "commentary") {
      const pageToc = await api<Parameters<typeof commentaryList>[0]>(`/api/docs?id=${encodeURIComponent(entry.id)}`);
      stem = stripExt(commentaryList(pageToc)[0] || "");
      if (!stem) {
        showToast(`해설 문서가 없습니다. (${mainStem})`, "error");
        return;
      }
    }
    const { log } = await api<{ log: { status: string; md_key: string | null } | null }>(`/api/dictionary/mathpix?bookStem=${encodeURIComponent(stem)}`);
    if (!log || log.status !== "saved" || !log.md_key) {
      showToast(`저장된 ${kind === "commentary" ? "해설 " : ""}MD 가 없습니다. (${stem})`, "error");
      return;
    }
    const content = await fetchMdText(log.md_key);
    const fileName = log.md_key.split("/").pop() || log.md_key;
    replaceDoc(content);
    setLoadedFileName(fileName);
    setSelectedEntry(entry);
    setSelectedDirectKey(null);
    setDocKind(kind);
    if (kind === "commentary") setRangeMode(false);
    showToast(`'${fileName}' ${kind === "commentary" ? "해설 문서 " : "저장소에서 "}로드 완료! (${content.length.toLocaleString()} 자)`, "success");
  };

  const handleSelectEntry = async (entry: DocEntry) => {
    if (selectedEntry?.id === entry.id) {
      clearSelectedEntry();
      return;
    }
    setChipLoadingId(entry.id);
    try {
      await loadEntryDoc(entry, "main");
    } catch (err) {
      showToast(`저장소 로드 오류: ${err instanceof Error ? err.message : "파일 조회 실패"}`, "error");
    } finally {
      setChipLoadingId(null);
    }
  };

  const handleSelectKind = async (kind: "main" | "commentary") => {
    if (!selectedEntry || kind === docKind || chipLoadingId || kindLoading) return;
    setKindLoading(kind);
    try {
      await loadEntryDoc(selectedEntry, kind);
    } catch (err) {
      showToast(`${kind === "commentary" ? "해설 문서 로드 오류" : "저장소 로드 오류"}: ${err instanceof Error ? err.message : "파일 조회 실패"}`, "error");
    } finally {
      setKindLoading(null);
    }
  };

  // 범위 선택: 라인넘버 두 번 클릭 → 가운데 열의 선택 md
  const handleLineClick = (start: number, end: number) => {
    if (!rangeMode) return;
    if (!anchor) {
      setAnchorState({ start, end, content: viewerText });
      showToast(`시작 ${start}행 선택 — 끝 라인을 클릭하세요`, "info");
      return;
    }
    const { from: l1, to: l2 } = completeRange(anchor, { start, end });
    setAnchorState(null);
    const selMd = sliceLines(viewerText, l1, l2);
    setSelection({ md: selMd, from: l1, to: l2 });
    setCartoonTitle(rangeTitle(selMd, l1, l2));
    showToast(`범위 선택: L${l1} ~ L${l2}`, "success");
  };
  const handleViewerClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const btn = (e.target as HTMLElement).closest<HTMLElement>('[data-testid="md-line-number"]');
    if (btn) handleLineClick(Number(btn.dataset.lineStart), Number(btn.dataset.lineEnd));
  };

  const writeScript = async () => {
    if (!selection || !canWriteScript({ selectionMd: selection.md, writing })) return;
    if (script.trim() && script !== lastGenerated && !window.confirm("카툰 스크립트를 새로 쓸까요? 지금 내용은 사라집니다.")) return;
    setWriting(true);
    try {
      const r = await api<{ script: string }>("/api/md2cartoon/script", post({ kind: promptKind, fileName: loadedFileName, md: selection.md, range: { from: selection.from, to: selection.to }, rangeTitle: rangeTitle(selection.md, selection.from, selection.to), title: cartoonTitle.trim() || undefined }));
      setScript(r.script);
      setLastGenerated(r.script);
    } catch (err) {
      showToast(err instanceof Error ? err.message : "카툰 스크립트 작성 실패", "error");
    } finally {
      setWriting(false);
    }
  };

  const runPublish = async (target: JobView) => {
    const ref = jobRef.current;
    if (!selection || !ref || ref.jobId !== target.jobId || !canPublish({ job: target, publishedJobId, publishing })) return;
    // 같은 이벤트 루프 안의 연속 호출도 막는 동기 가드(요청 중이거나 이미 게시한 jobId)
    if (publishGuardRef.current.has(target.jobId)) return;
    publishGuardRef.current.add(target.jobId);
    setPublishing(true);
    let ok = false;
    try {
      const r = await api<{ cartoonId: number }>(`/api/md2cartoon/jobs/${target.jobId}/publish`, post({
        title: `${fileStem(loadedFileName)} L${selection.from}-L${selection.to}`,
        fileName: loadedFileName,
        rangeTitle: rangeTitle(selection.md, selection.from, selection.to),
        range: { from: selection.from, to: selection.to },
        kind: promptKind,
        sourceMd: ref.md,
        script: ref.script,
      }));
      ok = true;
      setPublishedJobId(target.jobId);
      showToast(`게시했습니다(#${r.cartoonId}). '목록'에서 볼 수 있습니다.`, "success");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "게시 실패", "error");
    } finally {
      if (!ok) publishGuardRef.current.delete(target.jobId);
      if (aliveRef.current) setPublishing(false);
    }
  };

  const fetchJob = async (jobId: string) => (await api<{ job: JobView }>(`/api/md2cartoon/jobs/${jobId}`)).job;

  // Webtoon: 작업 생성 → 폴링 → (비용 확인) 렌더 → 폴링 → 결과 모달
  const runWebtoon = async () => {
    if (!selection || !canStartWebtoon({ selectionMd: selection.md, script, jobRunning: webtoonBusy })) return;
    setWebtoonBusy(true);
    try {
      let cur: JobView | null = null;
      const prev = jobRef.current;
      const first = webtoonNextAction({ job: job?.jobId === prev?.jobId ? job : null, lastMd: prev?.md ?? null, lastScript: prev?.script ?? null, md: selection.md, script });
      if (prev && job && first !== "create" && job.status === "ready_to_render" && (job.plan?.toRender ?? 0) > 0) {
        cur = job;
      } else {
        const title = `${fileStem(loadedFileName)} L${selection.from}-L${selection.to}`;
        const created = await api<{ job: JobView }>("/api/md2cartoon/jobs", post({ title, md: selection.md, script }));
        cur = created.job;
        jobRef.current = { jobId: cur.jobId, md: selection.md, script };
        setJob(cur);
      }
      const jobId = cur.jobId;
      let rendering = false;
      for (;;) {
        if (!aliveRef.current) return;
        const action = webtoonNextAction({ job: cur, lastMd: selection.md, lastScript: script, md: selection.md, script });
        if (action === "show_error") {
          showToast(cur.error ?? "웹툰 작업이 실패했습니다.", "error");
          return;
        }
        if (action === "show_result") {
          setResultOpen(true);
          if (aliveRef.current) void runPublish(cur);
          return;
        }
        if (action === "blocked") {
          showToast(cur.plan?.reason ?? "렌더할 수 없습니다.", "error");
          return;
        }
        if (action === "render" || action === "confirm_render") {
          if (rendering) return; // 예산에 막혀 남은 패널이 있다
          const plan = cur.plan!;
          let confirmedUsd: number | undefined;
          if (action === "confirm_render") {
            if (!window.confirm(costConfirmMessage(plan))) return;
            confirmedUsd = plan.estimateUsd;
          }
          await api(`/api/md2cartoon/jobs/${jobId}/render`, post(confirmedUsd != null ? { confirmedUsd } : {}));
          rendering = true;
        }
        await sleep(POLL_MS);
        if (!aliveRef.current) return;
        cur = await fetchJob(jobId);
        setJob(cur);
      }
    } catch (err) {
      showToast(err instanceof Error ? err.message : "웹툰 작업 실패", "error");
    } finally {
      if (aliveRef.current) setWebtoonBusy(false);
    }
  };

  const remaining = job && job.status === "ready_to_render" && job.plan && job.plan.toRender > 0 && job.plan.allowed ? job.plan.toRender : 0;
  const statusText = job ? (remaining && jobRef.current?.jobId === job.jobId ? `남은 패널 ${remaining}장 — Webtoon을 다시 누르면 이어서 렌더` : STATUS_TEXT[job.status]) : "";

  return (
    <div className="flex flex-col h-screen bg-[#0b0f19] text-[#f3f4f6] font-sans antialiased overflow-hidden">
      <AppHeader subtitle="MD → 카툰 스크립트 → 웹툰" />
      {toast && (
        <div className="fixed top-16 right-6 z-50">
          <div
            className={`flex items-center gap-2.5 px-4 py-2.5 rounded-xl shadow-2xl border text-xs font-medium backdrop-blur-md ${
              toast.type === "success" ? "bg-emerald-950/80 border-emerald-500/40 text-emerald-200" : toast.type === "error" ? "bg-red-950/80 border-red-500/40 text-red-200" : "bg-blue-950/80 border-blue-500/40 text-blue-200"
            }`}
          >
            {toast.type === "success" ? <Check className="w-4 h-4 text-emerald-400 shrink-0" /> : toast.type === "error" ? <AlertCircle className="w-4 h-4 text-red-400 shrink-0" /> : <HelpCircle className="w-4 h-4 text-blue-400 shrink-0" />}
            <span>{toast.message}</span>
          </div>
        </div>
      )}
      {resultOpen && job?.result && <WebtoonResultModal jobId={job.jobId} result={job.result} title={selection ? `${fileStem(loadedFileName)} L${selection.from}-L${selection.to}` : "웹툰"} onClose={() => setResultOpen(false)} />}

      <main className="flex-1 flex flex-col p-4 md:p-6 gap-4 overflow-hidden">
        <DocListBar
          entries={entries} loading={docsLoading} selectedId={selectedEntry?.id ?? null} chipLoadingId={chipLoadingId} onSelect={handleSelectEntry}
          showKinds={!!selectedEntry} docKind={docKind} kindLoading={kindLoading} onSelectKind={handleSelectKind}
          totalItems={totalItems} currentPage={currentPage} totalPages={totalPages} onPage={loadDocPage}
        />
        <DirectFilesBar
          entries={directEntries} loading={directLoading} selectedKey={selectedDirectKey} chipLoadingKey={directChipLoadingKey} onSelect={handleSelectDirect}
          total={directTotal} page={directPage} totalPages={directTotalPages} onPage={loadDirectPage}
        />

        <div className="flex-1 min-h-0 grid grid-cols-3 gap-4">
          {/* 왼쪽: 수식 렌더링 뷰어 */}
          <section data-testid="m2c-viewer" className="glass rounded-2xl border border-white/10 flex flex-col overflow-hidden shadow-xl min-h-0 min-w-0">
            <div className="px-4 py-2 bg-white/5 border-b border-white/5 flex items-center gap-2 shrink-0">
              <button
                type="button"
                aria-pressed={rangeMode}
                onClick={() => {
                  setRangeMode((v) => !v);
                  setAnchorState(null);
                }}
                title="라인넘버를 두 번 클릭해 범위를 선택합니다."
                className={`px-2.5 py-1 rounded-lg border text-xs font-medium transition-all ${rangeMode ? "bg-emerald-500/30 border-emerald-500/60 text-emerald-100" : "border-white/10 hover:bg-white/10 text-gray-300"}`}
              >
                범위 선택
              </button>
              <Sparkles className="w-4 h-4 text-emerald-400" />
              <span className="text-xs font-bold text-gray-200 truncate">Markdown & LaTeX 수식 렌더링 뷰어</span>
            </div>
            <div ref={viewerRef} onClick={handleViewerClick} className="flex-1 overflow-y-auto p-4 bg-[#090d16]/80 selection:bg-blue-500/30">
              {viewerText.trim() ? (
                <div className="prose prose-invert prose-orange text-gray-200 text-sm leading-relaxed space-y-4">
                  <MdRenderedView chunks={chunks} mountedCount={mountedCount} totalLines={totalLines} />
                </div>
              ) : (
                <div className="text-center text-xs text-gray-500 py-8">표시할 Markdown 내용이 없습니다</div>
              )}
            </div>
          </section>

          {/* 가운데: 선택 md */}
          <section data-testid="m2c-selection" className="glass rounded-2xl border border-white/10 flex flex-col overflow-hidden shadow-xl min-h-0 min-w-0">
            <div className="px-4 py-2 bg-white/5 border-b border-white/5 flex items-center gap-2 shrink-0">
              <FileText className="w-4 h-4 text-orange-400 shrink-0" />
              <span data-testid="m2c-selection-title" className="text-xs font-bold text-gray-200 truncate">
                {selection ? `${loadedFileName} L${selection.from}-L${selection.to}` : "선택 md"}
              </span>
            </div>
            <div className="px-3 py-1.5 border-b border-white/5 shrink-0">
              <input
                type="text"
                data-testid="m2c-title"
                aria-label="카툰 제목"
                placeholder="카툰 제목"
                maxLength={300}
                value={cartoonTitle}
                onChange={(e) => setCartoonTitle(e.target.value)}
                disabled={!selection}
                className="w-full bg-[#090d16]/80 border border-white/10 rounded-lg text-xs text-gray-200 px-2 py-1 outline-none"
              />
            </div>
            <div className="flex-1 overflow-y-auto p-4 bg-[#090d16]/80">
              {selection ? (
                <div className="prose prose-invert prose-orange text-gray-200 text-sm leading-relaxed space-y-4">
                  <MdRenderedView chunks={selChunks} mountedCount={selChunks.length} totalLines={selTotal} />
                </div>
              ) : (
                <p className="text-xs text-gray-500">왼쪽 뷰어에서 &lsquo;범위 선택&rsquo;으로 라인 범위를 고르세요.</p>
              )}
            </div>
            <div className="px-3 py-2 border-t border-white/10 flex items-center justify-between gap-2 shrink-0">
              <div className="flex items-center gap-1.5">
                {(["story", "concept"] as const).map((k) => (
                  <button
                    key={k}
                    type="button"
                    aria-pressed={promptKind === k}
                    onClick={() => setPromptKind(k)}
                    className={`px-2.5 py-1 rounded-lg border text-xs font-medium transition-all ${promptKind === k ? "bg-orange-500/30 border-orange-500/60 text-orange-100" : "border-white/10 hover:bg-white/10 text-gray-300"}`}
                  >
                    {COMIC_KIND_LABELS[k]}
                  </button>
                ))}
              </div>
              <button
                type="button"
                data-testid="m2c-write"
                disabled={!canWriteScript({ selectionMd: selection?.md, writing })}
                onClick={writeScript}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 text-white font-bold text-xs disabled:opacity-40 disabled:cursor-not-allowed"
              >
                {writing && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                카툰 스크립트 작성
              </button>
            </div>
          </section>

          {/* 오른쪽: 카툰 스크립트 */}
          <section data-testid="m2c-script" className="glass rounded-2xl border border-white/10 flex flex-col overflow-hidden shadow-xl min-h-0 min-w-0">
            <div className="px-4 py-2 bg-white/5 border-b border-white/5 shrink-0 flex items-center justify-between">
              <span className="text-xs font-bold text-gray-200">카툰 스크립트</span>
              <button type="button" data-testid="m2c-list" onClick={() => router.push("/cartoon-views")} className="rounded px-2 py-0.5 text-[11px] font-semibold bg-gray-700 text-gray-200">
                목록
              </button>
            </div>
            <textarea
              value={script}
              onChange={(e) => setScript(e.target.value)}
              spellCheck={false}
              placeholder="'카툰 스크립트 작성'으로 만들거나 직접 입력하세요."
              className="flex-1 min-h-0 resize-none p-3 bg-[#090d16]/80 text-gray-200 font-mono text-xs leading-relaxed outline-none"
            />
            <div className="px-3 py-2 border-t border-white/10 flex items-center justify-between gap-2 shrink-0">
              <span data-testid="m2c-status" className="text-xs text-gray-400 truncate">{statusText}</span>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  data-testid="m2c-webtoon"
                  disabled={!canStartWebtoon({ selectionMd: selection?.md, script, jobRunning: webtoonBusy })}
                  onClick={runWebtoon}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 text-white font-bold text-xs disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  {webtoonBusy && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  Webtoon
                </button>
                <button
                  type="button"
                  data-testid="m2c-publish"
                  disabled={!canPublish({ job, publishedJobId, publishing })}
                  onClick={() => { if (job) void runPublish(job); }}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gray-700 text-gray-100 font-bold text-xs disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  {publishing && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  {job && publishedJobId === job.jobId ? "게시됨" : "Publish"}
                </button>
              </div>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
