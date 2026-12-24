"use client";

import { useState, useMemo, useEffect, useCallback, useRef } from "react";
import {
  Sparkles,
  Check,
  AlertCircle,
  Loader2,
  Upload,
  Save,
  Download,
  Plus,
  Trash2,
  Scissors,
  Merge,
  ArrowUp,
  ArrowDown,
  GripVertical,
  Copy,
  Image as ImageIcon,
  Layers,
  BookOpen,
  FolderOpen,
  X,
  Wand2,
} from "lucide-react";
import AppHeader from "@/components/AppHeader";
import { DirectFilesBar, type DirectEntry } from "@/components/md-viewer/DocBars";
import { MdRenderedView } from "@/components/md-viewer/MdRender";
import { splitMdChunks } from "@/lib/mdViewer";
import { COMIC_KIND_LABELS, type ComicKind } from "@/lib/comicPrompts";
import {
  parseQaDocument,
  buildGroupMarkdown,
  validateSectionGroups,
  moveItemToGroup,
  reorderItemInGroup,
  createGroup,
  mergeGroups,
  splitGroupAt,
  deleteGroup,
  updateGroupMeta,
  type QaDocItem,
  type QaDocument,
  type QaGroup,
} from "@/lib/qaGrouping";

type BookSummary = { book: string; itemCount: number; sectionCount: number };
type Toast = { message: string; type: "success" | "error" | "info" };

async function apiJson<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, init);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error((data as { error?: string }).error || `HTTP ${res.status}`);
  return data as T;
}

const SOURCE_BADGE: Record<NonNullable<QaGroup["source"]>, { label: string; cls: string }> = {
  ai: { label: "AI 추천", cls: "bg-violet-500/20 text-violet-300 border-violet-500/30" },
  concepts: { label: "개념 분류", cls: "bg-sky-500/20 text-sky-300 border-sky-500/30" },
  heuristic: { label: "규칙 초안", cls: "bg-amber-500/20 text-amber-300 border-amber-500/30" },
  manual: { label: "수동", cls: "bg-gray-500/20 text-gray-300 border-gray-500/30" },
};

export default function QaGroupingClient() {
  const [books, setBooks] = useState<BookSummary[]>([]);
  const [doc, setDoc] = useState<QaDocument | null>(null);
  const [conceptSeeds, setConceptSeeds] = useState<QaGroup[]>([]);
  const [groups, setGroups] = useState<QaGroup[]>([]);
  const [activeSection, setActiveSection] = useState<string>("");
  const [selectedGroupId, setSelectedGroupId] = useState<string | null>(null);

  const [loadingDoc, setLoadingDoc] = useState<boolean>(false);
  const [autoGrouping, setAutoGrouping] = useState<boolean>(false);
  const [autoGroupProgress, setAutoGroupProgress] = useState<string>("");
  const [targetSize, setTargetSize] = useState<number>(3);
  const [aiInstruction, setAiInstruction] = useState<string>("");

  const [dirty, setDirty] = useState<boolean>(false);
  const [saving, setSaving] = useState<boolean>(false);
  const [lastSavedAt, setLastSavedAt] = useState<string | null>(null);
  const [toast, setToast] = useState<Toast | null>(null);

  // S3 direct-md-files 토글 바
  const [showDirectBar, setShowDirectBar] = useState<boolean>(false);
  const [directEntries, setDirectEntries] = useState<DirectEntry[]>([]);
  const [directLoading, setDirectLoading] = useState<boolean>(false);
  const [directPage, setDirectPage] = useState<number>(1);
  const [directTotalPages, setDirectTotalPages] = useState<number>(0);
  const [directTotal, setDirectTotal] = useState<number>(0);
  const [directChipLoadingKey, setDirectChipLoadingKey] = useState<string | null>(null);
  const [selectedDirectKey, setSelectedDirectKey] = useState<string | null>(null);

  // 드래그 앤 드롭 상태
  const [dragItemId, setDragItemId] = useState<string | null>(null);
  const [dragOverGroupId, setDragOverGroupId] = useState<string | null>(null);

  // 우측 카툰 대본 생성 상태
  const [promptKind, setPromptKind] = useState<ComicKind>("concept");
  const [writingScript, setWritingScript] = useState<boolean>(false);
  const [generatedScript, setGeneratedScript] = useState<{ groupId: string; text: string } | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const showToast = useCallback((message: string, type: Toast["type"] = "info") => {
    setToast({ message, type });
    setTimeout(() => setToast((prev) => (prev?.message === message ? null : prev)), 4000);
  }, []);

  const itemsById = useMemo(() => {
    const map = new Map<string, QaDocItem>();
    for (const it of doc?.items ?? []) map.set(it.id, it);
    return map;
  }, [doc]);

  const itemsBySection = useMemo(() => {
    const map = new Map<string, QaDocItem[]>();
    for (const sec of doc?.sections ?? []) map.set(sec, []);
    for (const it of doc?.items ?? []) {
      const list = map.get(it.section) ?? [];
      list.push(it);
      map.set(it.section, list);
    }
    return map;
  }, [doc]);

  const sectionGroups = useMemo(
    () => groups.filter((g) => g.section === activeSection),
    [groups, activeSection],
  );

  const activeSectionItems = useMemo(
    () => itemsBySection.get(activeSection) ?? [],
    [itemsBySection, activeSection],
  );

  const activeValidation = useMemo(
    () => validateSectionGroups(activeSectionItems, sectionGroups),
    [activeSectionItems, sectionGroups],
  );

  const selectedGroup = useMemo(() => {
    if (selectedGroupId) {
      const found = sectionGroups.find((g) => g.id === selectedGroupId);
      if (found) return found;
    }
    return sectionGroups[0] ?? null;
  }, [sectionGroups, selectedGroupId]);

  const previewMd = useMemo(
    () => (selectedGroup ? buildGroupMarkdown(selectedGroup, itemsById) : ""),
    [selectedGroup, itemsById],
  );

  const previewChunks = useMemo(() => splitMdChunks(previewMd), [previewMd]);
  const previewTotalLines = previewChunks.length ? previewChunks[previewChunks.length - 1].endLine : 0;

  // 저장된 그룹 상태 불러오기
  const loadSavedState = useCallback(async (docId: string): Promise<QaGroup[] | null> => {
    try {
      const res = await apiJson<{ found: boolean; groups?: QaGroup[]; updatedAt?: string }>(
        `/api/qa-grouping/state?docId=${encodeURIComponent(docId)}`,
      );
      if (res.found && Array.isArray(res.groups) && res.groups.length > 0) {
        setLastSavedAt(res.updatedAt ?? null);
        return res.groups;
      }
    } catch {
      /* 저장본 없으면 무시 */
    }
    setLastSavedAt(null);
    return null;
  }, []);

  // 기존 5과목 교과서 Q&A 불러오기
  const openBook = useCallback(
    async (bookName: string) => {
      setLoadingDoc(true);
      setSelectedDirectKey(null);
      try {
        const res = await apiJson<{ doc: QaDocument; conceptGroups: QaGroup[] }>(
          `/api/qa-grouping/books?book=${encodeURIComponent(bookName)}`,
        );
        setDoc(res.doc);
        setConceptSeeds(res.conceptGroups ?? []);
        const saved = await loadSavedState(res.doc.docId);
        const initialGroups = saved ?? res.conceptGroups ?? [];
        setGroups(initialGroups);
        setActiveSection(res.doc.sections[0] ?? "");
        setSelectedGroupId(null);
        setGeneratedScript(null);
        setDirty(false);
        showToast(
          saved
            ? `'${bookName}' 저장된 묶음(${saved.length}개)을 불러왔습니다.`
            : `'${bookName}' Q&A ${res.doc.items.length}문항을 불러왔습니다.`,
          "success",
        );
      } catch (e) {
        showToast(e instanceof Error ? e.message : "과목 불러오기 실패", "error");
      } finally {
        setLoadingDoc(false);
      }
    },
    [loadSavedState, showToast],
  );

  // 초기 과목 목록 로드 & 공통수학1 자동 오픈
  useEffect(() => {
    let cancelled = false;
    apiJson<{ books: BookSummary[] }>("/api/qa-grouping/books")
      .then((res) => {
        if (cancelled) return;
        setBooks(res.books ?? []);
        if (res.books?.length) {
          const first = res.books.find((b) => b.book === "공통수학1")?.book ?? res.books[0].book;
          void openBook(first);
        }
      })
      .catch(() => {
        if (!cancelled) showToast("교과서 과목 목록을 불러오지 못했습니다.", "error");
      });
    return () => {
      cancelled = true;
    };
  }, [openBook, showToast]);

  // S3 direct-md-files 목록 로드
  const loadDirectPage = useCallback(
    async (page: number) => {
      setDirectLoading(true);
      try {
        const data = await apiJson<{ entries: DirectEntry[]; page: number; total: number; total_pages: number }>(
          `/api/md-viewer/direct-files?page=${page}`,
        );
        setDirectEntries(data.entries ?? []);
        setDirectPage(data.page ?? page);
        setDirectTotal(data.total ?? 0);
        setDirectTotalPages(data.total_pages ?? 0);
      } catch {
        showToast("S3 MD 파일 목록 조회 실패", "error");
      } finally {
        setDirectLoading(false);
      }
    },
    [showToast],
  );

  useEffect(() => {
    if (showDirectBar && directEntries.length === 0 && !directLoading) {
      void loadDirectPage(1);
    }
  }, [showDirectBar, directEntries.length, directLoading, loadDirectPage]);

  // 마크다운 문자열을 Q&A 문서로 열기
  const openMarkdownText = useCallback(
    async (rawMd: string, docId: string, label: string) => {
      const parsed = parseQaDocument(rawMd, docId);
      if (parsed.items.length === 0) {
        showToast("파싱할 Q&A 항목(### Q1. ... 형식)을 찾지 못했습니다.", "error");
        return;
      }
      setDoc(parsed);
      setConceptSeeds([]);
      const saved = await loadSavedState(parsed.docId);
      setGroups(saved ?? []);
      setActiveSection(parsed.sections[0] ?? "");
      setSelectedGroupId(null);
      setGeneratedScript(null);
      setDirty(false);
      showToast(
        saved
          ? `'${label}' 저장된 묶음(${saved.length}개)을 불러왔습니다.`
          : `'${label}'에서 ${parsed.sections.length}개 단원, ${parsed.items.length}문항을 파싱했습니다. AI 자동 묶기를 실행해 보세요.`,
        "success",
      );
    },
    [loadSavedState, showToast],
  );

  // 로컬 .md 파일 업로드
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result ?? "");
      const stem = file.name.replace(/\.[^.]+$/, "") || file.name;
      setSelectedDirectKey(null);
      void openMarkdownText(text, stem, file.name);
    };
    reader.readAsText(file, "utf-8");
    e.target.value = "";
  };

  // S3 direct-md-files 칩 클릭
  const handleSelectDirect = async (entry: DirectEntry) => {
    setDirectChipLoadingKey(entry.key);
    try {
      const res = await fetch(`/api/proxy-md?key=${encodeURIComponent(entry.key)}`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const md = await res.text();
      setSelectedDirectKey(entry.key);
      await openMarkdownText(md, entry.key, entry.name);
    } catch (e) {
      showToast(e instanceof Error ? e.message : "S3 파일 로드 실패", "error");
    } finally {
      setDirectChipLoadingKey(null);
    }
  };

  // 그룹 변경 헬퍼
  const mutateGroups = useCallback((updater: (prev: QaGroup[]) => QaGroup[]) => {
    setGroups((prev) => updater(prev));
    setDirty(true);
  }, []);

  // 현재 단원 AI 자동 묶기
  const runAutoGroupSection = async (sectionName: string, silent = false) => {
    const items = itemsBySection.get(sectionName) ?? [];
    if (items.length === 0) return;
    setAutoGrouping(true);
    setAutoGroupProgress(`「${sectionName}」 묶는 중…`);
    try {
      const res = await apiJson<{ groups: QaGroup[]; method: "ai" | "heuristic"; warning?: string }>(
        "/api/qa-grouping/auto-group",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            section: sectionName,
            items,
            targetSize,
            instruction: aiInstruction.trim() || undefined,
          }),
        },
      );
      mutateGroups((prev) => [...prev.filter((g) => g.section !== sectionName), ...res.groups]);
      if (sectionName === activeSection) {
        setSelectedGroupId(res.groups[0]?.id ?? null);
      }
      if (!silent) {
        if (res.warning) showToast(res.warning, "info");
        else showToast(`「${sectionName}」을 ${res.groups.length}개 묶음으로 자동 생성했습니다.`, "success");
      }
    } catch (e) {
      showToast(e instanceof Error ? e.message : "자동 묶기 실패", "error");
    } finally {
      setAutoGrouping(false);
      setAutoGroupProgress("");
    }
  };

  // 전체 단원 AI 자동 묶기
  const runAutoGroupAll = async () => {
    if (!doc || doc.sections.length === 0) return;
    setAutoGrouping(true);
    let okCount = 0;
    try {
      for (let i = 0; i < doc.sections.length; i++) {
        const sec = doc.sections[i];
        const items = itemsBySection.get(sec) ?? [];
        if (items.length === 0) continue;
        setAutoGroupProgress(`전체 단원 묶는 중 (${i + 1}/${doc.sections.length}): ${sec}`);
        const res = await apiJson<{ groups: QaGroup[] }>("/api/qa-grouping/auto-group", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            section: sec,
            items,
            targetSize,
            instruction: aiInstruction.trim() || undefined,
          }),
        });
        mutateGroups((prev) => [...prev.filter((g) => g.section !== sec), ...res.groups]);
        okCount++;
      }
      showToast(`전체 ${okCount}개 단원의 묶음 초안을 생성했습니다.`, "success");
    } catch (e) {
      showToast(e instanceof Error ? e.message : "전체 자동 묶기 중 오류 발생", "error");
    } finally {
      setAutoGrouping(false);
      setAutoGroupProgress("");
    }
  };

  // 저장
  const handleSave = async () => {
    if (!doc) return;
    setSaving(true);
    try {
      const res = await apiJson<{ ok: boolean; storage: string; updatedAt: string }>("/api/qa-grouping/state", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ docId: doc.docId, title: doc.title, groups }),
      });
      setDirty(false);
      setLastSavedAt(res.updatedAt);
      showToast(`묶음 ${groups.length}개를 저장했습니다 (${res.storage}).`, "success");
    } catch (e) {
      showToast(e instanceof Error ? e.message : "저장 실패", "error");
    } finally {
      setSaving(false);
    }
  };

  // JSON 내보내기
  const handleExportJson = () => {
    if (!doc) return;
    const payload = {
      docId: doc.docId,
      title: doc.title,
      exportedAt: new Date().toISOString(),
      groups: groups.map((g) => ({
        ...g,
        markdown: buildGroupMarkdown(g, itemsById),
      })),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${doc.docId}-qa-groups.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // 묶음별 MD 내보내기
  const handleExportMd = () => {
    if (!doc) return;
    const parts: string[] = [`# ${doc.title} — 묶음 정리`, ""];
    for (const sec of doc.sections) {
      const secGroups = groups.filter((g) => g.section === sec);
      if (secGroups.length === 0) continue;
      parts.push(`## ${sec}`, "");
      secGroups.forEach((g, idx) => {
        parts.push(`<!-- GROUP ${idx + 1} [${g.status}] ${g.title} -->`);
        parts.push(buildGroupMarkdown(g, itemsById));
        parts.push("", "---", "");
      });
    }
    const blob = new Blob([parts.join("\n")], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${doc.docId}-qa-groups.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // 선택 묶음으로 만화 대본 생성 (/api/md2cartoon/script)
  const handleGenerateCartoonScript = async () => {
    if (!doc || !selectedGroup || !previewMd.trim()) return;
    setWritingScript(true);
    try {
      const res = await apiJson<{ script?: string; content?: string; error?: string }>("/api/md2cartoon/script", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind: promptKind,
          fileName: `${doc.docId}-${selectedGroup.title}.md`,
          title: selectedGroup.title,
          rangeTitle: `${selectedGroup.section} · ${selectedGroup.title}`,
          md: previewMd,
        }),
      });
      const text = res.script ?? res.content ?? "";
      if (!text) throw new Error("생성된 대본이 비어 있습니다.");
      setGeneratedScript({ groupId: selectedGroup.id, text });
      showToast(`'${selectedGroup.title}' 만화 대본을 생성했습니다.`, "success");
    } catch (e) {
      showToast(e instanceof Error ? e.message : "만화 대본 생성 실패", "error");
    } finally {
      setWritingScript(false);
    }
  };

  const copyText = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      showToast(`${label} 복사 완료`, "success");
    } catch {
      showToast("클립보드 복사 실패", "error");
    }
  };

  // 전체 진행률 요약
  const overallStats = useMemo(() => {
    const totalItems = doc?.items.length ?? 0;
    const assignedSet = new Set<string>();
    for (const g of groups) for (const id of g.itemIds) if (itemsById.has(id)) assignedSet.add(id);
    const confirmedGroups = groups.filter((g) => g.status === "confirmed").length;
    return {
      totalItems,
      assignedItems: assignedSet.size,
      totalGroups: groups.length,
      confirmedGroups,
    };
  }, [doc, groups, itemsById]);

  return (
    <div className="min-h-screen bg-[#0a0a0f] text-gray-100 flex flex-col">
      <AppHeader subtitle="단원별 Q&A 밀접 질문 묶음 · 확인 및 재작업" />

      {/* 토스트 */}
      {toast && (
        <div
          className={`fixed bottom-5 right-5 z-50 px-4 py-2.5 rounded-xl border text-xs font-medium shadow-xl flex items-center gap-2 ${
            toast.type === "success"
              ? "bg-emerald-950/90 border-emerald-500/40 text-emerald-200"
              : toast.type === "error"
                ? "bg-red-950/90 border-red-500/40 text-red-200"
                : "bg-slate-900/95 border-white/15 text-gray-200"
          }`}
        >
          {toast.type === "success" ? <Check className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
          <span>{toast.message}</span>
        </div>
      )}

      {/* 상단 문서 선택 & 저장 바 */}
      <div className="border-b border-white/10 bg-[#101018] px-5 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-semibold text-gray-400 flex items-center gap-1 mr-1">
            <BookOpen className="w-3.5 h-3.5 text-orange-400" />
            교과서 Q&A:
          </span>
          {books.map((b) => {
            const active = doc?.docId === b.book;
            return (
              <button
                key={b.book}
                onClick={() => void openBook(b.book)}
                disabled={loadingDoc}
                className={`px-3 py-1 rounded-lg text-xs font-semibold border transition-all ${
                  active
                    ? "bg-orange-500/20 border-orange-500 text-orange-300"
                    : "bg-white/5 border-white/10 text-gray-300 hover:bg-white/10"
                }`}
              >
                {b.book} <span className="text-[10px] opacity-70">({b.itemCount})</span>
              </button>
            );
          })}

          <div className="h-4 w-px bg-white/10 mx-1" />

          <input ref={fileInputRef} type="file" accept=".md,.txt" onChange={handleFileUpload} className="hidden" />
          <button
            onClick={() => fileInputRef.current?.click()}
            className="px-2.5 py-1 rounded-lg text-xs font-medium bg-white/5 border border-white/10 hover:bg-white/10 text-gray-200 flex items-center gap-1.5"
          >
            <Upload className="w-3.5 h-3.5 text-amber-400" />
            로컬 .md 열기
          </button>

          <button
            onClick={() => setShowDirectBar((v) => !v)}
            className={`px-2.5 py-1 rounded-lg text-xs font-medium border flex items-center gap-1.5 ${
              showDirectBar
                ? "bg-amber-500/20 border-amber-500/50 text-amber-200"
                : "bg-white/5 border-white/10 hover:bg-white/10 text-gray-200"
            }`}
          >
            <FolderOpen className="w-3.5 h-3.5 text-amber-400" />
            S3 파일
          </button>
        </div>

        <div className="flex items-center gap-2">
          {doc && (
            <span className="text-[11px] text-gray-400 mr-1">
              배정 <strong className="text-white">{overallStats.assignedItems}/{overallStats.totalItems}</strong> · 확정{" "}
              <strong className="text-emerald-300">{overallStats.confirmedGroups}/{overallStats.totalGroups}</strong>
              {lastSavedAt && <span className="ml-2 text-gray-500">저장됨</span>}
            </span>
          )}
          <button
            onClick={handleSave}
            disabled={!doc || saving}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${
              dirty
                ? "bg-orange-500 hover:bg-orange-400 text-black shadow-lg shadow-orange-500/20"
                : "bg-white/10 hover:bg-white/15 text-gray-200"
            } disabled:opacity-40`}
          >
            {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
            저장{dirty ? " *" : ""}
          </button>
          <button
            onClick={handleExportJson}
            disabled={!doc || groups.length === 0}
            className="px-2.5 py-1.5 rounded-lg text-xs font-medium bg-white/5 border border-white/10 hover:bg-white/10 text-gray-200 flex items-center gap-1 disabled:opacity-40"
          >
            <Download className="w-3.5 h-3.5" />
            JSON
          </button>
          <button
            onClick={handleExportMd}
            disabled={!doc || groups.length === 0}
            className="px-2.5 py-1.5 rounded-lg text-xs font-medium bg-white/5 border border-white/10 hover:bg-white/10 text-gray-200 flex items-center gap-1 disabled:opacity-40"
          >
            <Download className="w-3.5 h-3.5" />
            MD
          </button>
        </div>
      </div>

      {/* S3 direct-md-files 선택 바 (토글) */}
      {showDirectBar && (
        <div className="border-b border-white/10 bg-[#0d0d14] px-5 py-2">
          <DirectFilesBar
            entries={directEntries}
            loading={directLoading}
            page={directPage}
            totalPages={directTotalPages}
            total={directTotal}
            selectedKey={selectedDirectKey}
            chipLoadingKey={directChipLoadingKey}
            onPage={(p) => void loadDirectPage(p)}
            onSelect={(entry) => void handleSelectDirect(entry)}
          />
        </div>
      )}

      {/* 메인 3단 작업 영역 */}
      {loadingDoc ? (
        <div className="flex-1 flex items-center justify-center gap-2 text-gray-400 text-sm">
          <Loader2 className="w-5 h-5 animate-spin text-orange-400" />
          문서를 불러오는 중…
        </div>
      ) : !doc ? (
        <div className="flex-1 flex items-center justify-center text-gray-500 text-sm">
          상단에서 교과서 과목을 선택하거나 Q&A 마크다운 파일을 열어 주세요.
        </div>
      ) : (
        <div className="flex-1 grid grid-cols-12 min-h-0">
          {/* 좌측: 단원 목록 & AI 자동 묶기 컨트롤 (3 cols) */}
          <aside className="col-span-12 lg:col-span-3 border-r border-white/10 bg-[#0d0d14] flex flex-col min-h-0">
            <div className="p-3 border-b border-white/10 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-gray-200 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-violet-400" />
                  AI 자동 묶기
                </span>
                <label className="text-[11px] text-gray-400 flex items-center gap-1.5">
                  권장 문항
                  <select
                    value={targetSize}
                    onChange={(e) => setTargetSize(Number(e.target.value))}
                    className="bg-black/40 border border-white/15 rounded px-1.5 py-0.5 text-xs text-white"
                  >
                    {[2, 3, 4, 5].map((n) => (
                      <option key={n} value={n}>
                        {n}개
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <input
                type="text"
                value={aiInstruction}
                onChange={(e) => setAiInstruction(e.target.value)}
                placeholder="추가 기준 (예: 공식 유도+주의점을 한 편으로)"
                className="w-full bg-black/40 border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-gray-200 placeholder:text-gray-600 focus:outline-none focus:border-violet-500/60"
              />

              <div className="grid grid-cols-2 gap-1.5">
                <button
                  onClick={() => void runAutoGroupSection(activeSection)}
                  disabled={!activeSection || autoGrouping}
                  className="px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-violet-600/80 hover:bg-violet-500 text-white flex items-center justify-center gap-1 disabled:opacity-40"
                >
                  {autoGrouping ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Wand2 className="w-3.5 h-3.5" />}
                  현재 단원 묶기
                </button>
                <button
                  onClick={() => void runAutoGroupAll()}
                  disabled={autoGrouping}
                  className="px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-white/10 hover:bg-white/15 text-gray-200 flex items-center justify-center gap-1 disabled:opacity-40"
                >
                  <Layers className="w-3.5 h-3.5" />
                  전체 단원
                </button>
              </div>

              {conceptSeeds.length > 0 && (
                <button
                  onClick={() => {
                    const secSeeds = conceptSeeds.filter((g) => g.section === activeSection);
                    mutateGroups((prev) => [...prev.filter((g) => g.section !== activeSection), ...secSeeds]);
                    showToast(`「${activeSection}」에 기존 개념 분류 ${secSeeds.length}개를 적용했습니다.`, "info");
                  }}
                  disabled={autoGrouping}
                  className="w-full px-2.5 py-1 rounded-lg text-[11px] font-medium bg-sky-500/10 border border-sky-500/30 text-sky-300 hover:bg-sky-500/20"
                >
                  현재 단원에 기존 개념 분류 초안 불러오기
                </button>
              )}

              {autoGroupProgress && (
                <div className="text-[11px] text-violet-300 flex items-center gap-1.5">
                  <Loader2 className="w-3 h-3 animate-spin shrink-0" />
                  <span className="truncate">{autoGroupProgress}</span>
                </div>
              )}
            </div>

            {/* 단원 리스트 */}
            <div className="flex-1 overflow-y-auto p-2 space-y-1">
              {doc.sections.map((sec, idx) => {
                const secItems = itemsBySection.get(sec) ?? [];
                const secGrps = groups.filter((g) => g.section === sec);
                const val = validateSectionGroups(secItems, secGrps);
                const isActive = sec === activeSection;
                return (
                  <button
                    key={sec}
                    onClick={() => {
                      setActiveSection(sec);
                      setSelectedGroupId(null);
                      setGeneratedScript(null);
                    }}
                    className={`w-full text-left px-3 py-2.5 rounded-xl border transition-all ${
                      isActive
                        ? "bg-orange-500/15 border-orange-500/60 text-white"
                        : "bg-white/[0.02] border-white/5 text-gray-300 hover:bg-white/[0.06]"
                    }`}
                  >
                    <div className="text-xs font-semibold truncate">
                      {idx + 1}. {sec}
                    </div>
                    <div className="mt-1 flex items-center justify-between text-[10px] text-gray-400">
                      <span>
                        {secItems.length}문항 · {val.totalGroupCount}묶음
                      </span>
                      <span className="flex items-center gap-1.5">
                        {val.unassignedIds.length > 0 && (
                          <span className="px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 font-semibold">
                            미배정 {val.unassignedIds.length}
                          </span>
                        )}
                        {val.totalGroupCount > 0 && (
                          <span
                            className={
                              val.confirmedGroupCount === val.totalGroupCount
                                ? "text-emerald-400 font-semibold"
                                : "text-gray-400"
                            }
                          >
                            확정 {val.confirmedGroupCount}/{val.totalGroupCount}
                          </span>
                        )}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </aside>

          {/* 중앙: 단원 내 묶음 확인 & 재작업 보드 (5 cols) */}
          <main className="col-span-12 lg:col-span-5 border-r border-white/10 flex flex-col min-h-0 overflow-hidden">
            {/* 단원 헤더 */}
            <div className="px-4 py-3 border-b border-white/10 bg-[#101018] flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-bold text-white">{activeSection}</h2>
                <p className="text-[11px] text-gray-400">
                  총 {activeValidation.totalItems}문항 · {sectionGroups.length}묶음 · 확정{" "}
                  {activeValidation.confirmedGroupCount}
                  {activeValidation.unassignedIds.length > 0 && (
                    <span className="text-amber-300 ml-2">· 미배정 {activeValidation.unassignedIds.length}문항</span>
                  )}
                </p>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => {
                    const newId = `grp-${Date.now().toString(36)}`;
                    mutateGroups((prev) => createGroup(prev, activeSection, `${activeSection} 새 묶음`, [], newId));
                    setSelectedGroupId(newId);
                  }}
                  className="px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-white/10 hover:bg-white/15 text-white flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  새 묶음
                </button>
                <button
                  onClick={() =>
                    mutateGroups((prev) =>
                      prev.map((g) => (g.section === activeSection ? { ...g, status: "confirmed" } : g)),
                    )
                  }
                  disabled={sectionGroups.length === 0 || activeValidation.unassignedIds.length > 0}
                  title={
                    activeValidation.unassignedIds.length > 0
                      ? "미배정 문항이 없을 때 전체 확정할 수 있습니다."
                      : "현재 단원의 모든 묶음을 확정합니다."
                  }
                  className="px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-emerald-600/80 hover:bg-emerald-500 text-white flex items-center gap-1 disabled:opacity-40"
                >
                  <Check className="w-3.5 h-3.5" />
                  단원 확정
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {/* 미배정 문항 풀 */}
              {activeValidation.unassignedIds.length > 0 && (
                <div className="rounded-xl border border-amber-500/40 bg-amber-950/20 p-3 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-amber-300">
                      미배정 문항 ({activeValidation.unassignedIds.length})
                    </span>
                    <button
                      onClick={() => {
                        const newId = `grp-${Date.now().toString(36)}`;
                        mutateGroups((prev) =>
                          createGroup(prev, activeSection, `${activeSection} 새 묶음`, activeValidation.unassignedIds, newId),
                        );
                        setSelectedGroupId(newId);
                      }}
                      className="text-[11px] px-2 py-0.5 rounded bg-amber-500/20 text-amber-200 hover:bg-amber-500/30"
                    >
                      모두 새 묶음으로
                    </button>
                  </div>
                  <div className="space-y-1.5">
                    {activeValidation.unassignedIds.map((id) => {
                      const it = itemsById.get(id);
                      if (!it) return null;
                      return (
                        <div
                          key={id}
                          draggable
                          onDragStart={() => setDragItemId(id)}
                          onDragEnd={() => {
                            setDragItemId(null);
                            setDragOverGroupId(null);
                          }}
                          className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-black/40 border border-white/10 text-xs cursor-grab"
                        >
                          <GripVertical className="w-3.5 h-3.5 text-gray-500 shrink-0" />
                          <span className="font-mono text-[11px] text-amber-300 shrink-0">Q{it.seq}</span>
                          <span className="flex-1 truncate text-gray-200">{it.question}</span>
                          {sectionGroups.length > 0 && (
                            <select
                              defaultValue=""
                              onChange={(e) => {
                                if (!e.target.value) return;
                                mutateGroups((prev) => moveItemToGroup(prev, id, e.target.value));
                              }}
                              className="bg-black/60 border border-white/15 rounded px-1.5 py-0.5 text-[11px] text-gray-200"
                            >
                              <option value="" disabled>
                                묶음 선택…
                              </option>
                              {sectionGroups.map((g, i) => (
                                <option key={g.id} value={g.id}>
                                  #{i + 1} {g.title}
                                </option>
                              ))}
                            </select>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* 묶음이 없을 때 */}
              {sectionGroups.length === 0 && (
                <div className="rounded-xl border border-dashed border-white/15 p-8 text-center space-y-3">
                  <p className="text-sm text-gray-400">아직 이 단원의 묶음이 없습니다.</p>
                  <button
                    onClick={() => void runAutoGroupSection(activeSection)}
                    disabled={autoGrouping}
                    className="px-4 py-2 rounded-xl text-xs font-semibold bg-violet-600 hover:bg-violet-500 text-white inline-flex items-center gap-1.5"
                  >
                    <Wand2 className="w-4 h-4" />
                    AI로 밀접한 질문 자동 묶기
                  </button>
                </div>
              )}

              {/* 묶음 카드 리스트 */}
              {sectionGroups.map((g, gIdx) => {
                const isSelected = selectedGroup?.id === g.id;
                const isDragOver = dragOverGroupId === g.id;
                const badge = g.source ? SOURCE_BADGE[g.source] : null;
                const nextGroup = sectionGroups[gIdx + 1];

                return (
                  <div
                    key={g.id}
                    onClick={() => setSelectedGroupId(g.id)}
                    onDragOver={(e) => {
                      e.preventDefault();
                      if (dragOverGroupId !== g.id) setDragOverGroupId(g.id);
                    }}
                    onDragLeave={() => {
                      if (dragOverGroupId === g.id) setDragOverGroupId(null);
                    }}
                    onDrop={(e) => {
                      e.preventDefault();
                      if (dragItemId) {
                        mutateGroups((prev) => moveItemToGroup(prev, dragItemId, g.id));
                      }
                      setDragItemId(null);
                      setDragOverGroupId(null);
                    }}
                    className={`rounded-xl border p-3 space-y-2.5 transition-all cursor-pointer ${
                      isDragOver
                        ? "border-violet-400 bg-violet-950/30 ring-2 ring-violet-400/30"
                        : isSelected
                          ? "border-orange-500/70 bg-[#151522]"
                          : "border-white/10 bg-[#11111a] hover:border-white/20"
                    }`}
                  >
                    {/* 카드 상단: 제목 + 상태 + 액션 */}
                    <div className="flex items-center gap-2">
                      <span className="px-1.5 py-0.5 rounded bg-white/10 font-mono text-[11px] text-orange-300 shrink-0">
                        #{gIdx + 1}
                      </span>
                      <input
                        type="text"
                        value={g.title}
                        onClick={(e) => e.stopPropagation()}
                        onChange={(e) =>
                          mutateGroups((prev) => updateGroupMeta(prev, g.id, { title: e.target.value }))
                        }
                        className="flex-1 bg-transparent border-b border-transparent hover:border-white/15 focus:border-orange-400 focus:outline-none text-sm font-bold text-white py-0.5"
                      />
                      {badge && (
                        <span className={`px-1.5 py-0.5 rounded text-[10px] border shrink-0 ${badge.cls}`}>
                          {badge.label}
                        </span>
                      )}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          mutateGroups((prev) =>
                            updateGroupMeta(prev, g.id, {
                              status: g.status === "confirmed" ? "draft" : "confirmed",
                            }),
                          );
                        }}
                        className={`px-2 py-0.5 rounded-full text-[11px] font-semibold border shrink-0 ${
                          g.status === "confirmed"
                            ? "bg-emerald-500/20 border-emerald-500/50 text-emerald-300"
                            : "bg-white/5 border-white/15 text-gray-400 hover:text-white"
                        }`}
                      >
                        {g.status === "confirmed" ? "✓ 확정" : "초안"}
                      </button>
                    </div>

                    {/* 묶음 이유 메모 */}
                    <input
                      type="text"
                      value={g.rationale}
                      onClick={(e) => e.stopPropagation()}
                      onChange={(e) =>
                        mutateGroups((prev) => updateGroupMeta(prev, g.id, { rationale: e.target.value }))
                      }
                      placeholder="묶은 이유 / 만화 스토리 메모…"
                      className="w-full bg-black/25 border border-white/5 focus:border-white/20 rounded-lg px-2.5 py-1 text-[11px] text-gray-300 placeholder:text-gray-600 focus:outline-none"
                    />

                    {/* 소속 Q&A 리스트 */}
                    <div className="space-y-1">
                      {g.itemIds.length === 0 ? (
                        <div className="text-[11px] text-gray-500 py-3 text-center border border-dashed border-white/10 rounded-lg">
                          여기로 문항을 드래그해서 넣으세요
                        </div>
                      ) : (
                        g.itemIds.map((id, itemIdx) => {
                          const it = itemsById.get(id);
                          if (!it) return null;
                          return (
                            <div
                              key={id}
                              draggable
                              onDragStart={(e) => {
                                e.stopPropagation();
                                setDragItemId(id);
                              }}
                              onDragEnd={() => {
                                setDragItemId(null);
                                setDragOverGroupId(null);
                              }}
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedGroupId(g.id);
                              }}
                              className="group flex items-center gap-1.5 px-2 py-1.5 rounded-lg bg-black/35 border border-white/5 hover:border-white/15 text-xs"
                            >
                              <GripVertical className="w-3.5 h-3.5 text-gray-600 group-hover:text-gray-300 cursor-grab shrink-0" />
                              <span className="font-mono text-[11px] text-orange-300 shrink-0">Q{it.seq}</span>
                              <span className="flex-1 truncate text-gray-200" title={it.question}>
                                {it.question}
                              </span>
                              {it.hasImages && (
                                <span title="그림 포함" className="text-sky-400 shrink-0">
                                  <ImageIcon className="w-3 h-3" />
                                </span>
                              )}

                              {/* 문항 조작 버튼 */}
                              <div className="flex items-center gap-0.5 opacity-80 group-hover:opacity-100 shrink-0">
                                <button
                                  title="위로 이동"
                                  disabled={itemIdx === 0}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    mutateGroups((prev) => reorderItemInGroup(prev, g.id, id, "up"));
                                  }}
                                  className="p-1 rounded hover:bg-white/10 text-gray-400 hover:text-white disabled:opacity-25"
                                >
                                  <ArrowUp className="w-3 h-3" />
                                </button>
                                <button
                                  title="아래로 이동"
                                  disabled={itemIdx === g.itemIds.length - 1}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    mutateGroups((prev) => reorderItemInGroup(prev, g.id, id, "down"));
                                  }}
                                  className="p-1 rounded hover:bg-white/10 text-gray-400 hover:text-white disabled:opacity-25"
                                >
                                  <ArrowDown className="w-3 h-3" />
                                </button>
                                {itemIdx > 0 && (
                                  <button
                                    title="이 문항부터 새 묶음으로 분할"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      mutateGroups((prev) => splitGroupAt(prev, g.id, itemIdx));
                                    }}
                                    className="p-1 rounded hover:bg-white/10 text-gray-400 hover:text-amber-300"
                                  >
                                    <Scissors className="w-3 h-3" />
                                  </button>
                                )}
                                {sectionGroups.length > 1 && (
                                  <select
                                    value={g.id}
                                    title="다른 묶음으로 이동"
                                    onClick={(e) => e.stopPropagation()}
                                    onChange={(e) => {
                                      e.stopPropagation();
                                      if (e.target.value !== g.id) {
                                        mutateGroups((prev) => moveItemToGroup(prev, id, e.target.value));
                                      }
                                    }}
                                    className="bg-black/60 border border-white/10 rounded px-1 py-0.5 text-[10px] text-gray-300 max-w-[74px]"
                                  >
                                    {sectionGroups.map((tg, tIdx) => (
                                      <option key={tg.id} value={tg.id}>
                                        #{tIdx + 1}
                                      </option>
                                    ))}
                                  </select>
                                )}
                                <button
                                  title="묶음에서 빼기 (미배정으로)"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    mutateGroups((prev) => moveItemToGroup(prev, id, null));
                                  }}
                                  className="p-1 rounded hover:bg-red-500/20 text-gray-500 hover:text-red-300"
                                >
                                  <X className="w-3 h-3" />
                                </button>
                              </div>
                            </div>
                          );
                        })
                      )}
                    </div>

                    {/* 카드 하단 액션 */}
                    <div className="flex items-center justify-between pt-1 border-t border-white/5 text-[11px]">
                      <span className="text-gray-500">{g.itemIds.length}문항</span>
                      <div className="flex items-center gap-1.5">
                        {nextGroup && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              mutateGroups((prev) => mergeGroups(prev, nextGroup.id, g.id));
                            }}
                            className="px-2 py-0.5 rounded bg-white/5 hover:bg-white/10 text-gray-300 flex items-center gap-1"
                          >
                            <Merge className="w-3 h-3" />
                            #{gIdx + 2}와 병합
                          </button>
                        )}
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            mutateGroups((prev) => deleteGroup(prev, g.id));
                          }}
                          className="px-2 py-0.5 rounded bg-red-500/10 hover:bg-red-500/20 text-red-300 flex items-center gap-1"
                        >
                          <Trash2 className="w-3 h-3" />
                          삭제
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </main>

          {/* 우측: 선택 묶음 미리보기 & 만화 대본 생성 (4 cols) */}
          <section className="col-span-12 lg:col-span-4 bg-[#0d0d14] flex flex-col min-h-0 overflow-hidden">
            {!selectedGroup ? (
              <div className="flex-1 flex items-center justify-center text-xs text-gray-500 p-6 text-center">
                중앙에서 묶음을 선택하면 합쳐진 Q&A 수식·그림 미리보기와 만화 대본 생성을 할 수 있습니다.
              </div>
            ) : (
              <>
                <div className="px-4 py-3 border-b border-white/10 bg-[#101018] space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-bold text-white truncate">{selectedGroup.title}</h3>
                    <button
                      onClick={() => void copyText(previewMd, "묶음 마크다운")}
                      className="px-2 py-1 rounded-lg text-[11px] bg-white/5 border border-white/10 hover:bg-white/10 text-gray-200 flex items-center gap-1 shrink-0"
                    >
                      <Copy className="w-3 h-3" />
                      MD 복사
                    </button>
                  </div>

                  {/* 만화 대본 생성 컨트롤 */}
                  <div className="flex items-center gap-2">
                    <select
                      value={promptKind}
                      onChange={(e) => setPromptKind(e.target.value as ComicKind)}
                      className="bg-black/50 border border-white/15 rounded-lg px-2 py-1.5 text-xs text-gray-200"
                    >
                      {(Object.keys(COMIC_KIND_LABELS) as ComicKind[]).map((k) => (
                        <option key={k} value={k}>
                          {COMIC_KIND_LABELS[k]}
                        </option>
                      ))}
                    </select>
                    <button
                      onClick={() => void handleGenerateCartoonScript()}
                      disabled={writingScript || selectedGroup.itemIds.length === 0}
                      className="flex-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-orange-500 hover:bg-orange-400 text-black flex items-center justify-center gap-1.5 disabled:opacity-40"
                    >
                      {writingScript ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Sparkles className="w-3.5 h-3.5" />
                      )}
                      이 묶음으로 만화 대본 생성
                    </button>
                  </div>
                </div>

                {/* 생성된 만화 대본 박스 */}
                {generatedScript && generatedScript.groupId === selectedGroup.id && (
                  <div className="border-b border-orange-500/30 bg-orange-950/20 p-3 space-y-2 max-h-60 flex flex-col">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-orange-300">생성된 만화 대본</span>
                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => void copyText(generatedScript.text, "만화 대본")}
                          className="text-[11px] px-2 py-0.5 rounded bg-white/10 hover:bg-white/15 text-gray-200 flex items-center gap-1"
                        >
                          <Copy className="w-3 h-3" />
                          복사
                        </button>
                        <button
                          onClick={() => setGeneratedScript(null)}
                          className="text-gray-400 hover:text-white p-0.5"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                    <pre className="flex-1 overflow-y-auto text-[11px] text-gray-200 whitespace-pre-wrap font-sans bg-black/40 rounded-lg p-2.5 border border-white/10">
                      {generatedScript.text}
                    </pre>
                  </div>
                )}

                {/* 묶음 Q&A KaTeX + 그림 실시간 미리보기 */}
                <div className="flex-1 overflow-y-auto p-4 text-sm">
                  <MdRenderedView
                    chunks={previewChunks}
                    mountedCount={previewChunks.length}
                    totalLines={previewTotalLines}
                  />
                </div>
              </>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
