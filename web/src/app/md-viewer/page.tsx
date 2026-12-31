"use client";

import { useState, useRef, useMemo, useEffect, useCallback, useDeferredValue } from "react";
import AppHeader from "@/components/AppHeader";
import {
  FolderOpen,
  Download,
  Trash2,
  FileCode,
  FileText,
  Sparkles,
  Check,
  AlertCircle,
  Loader2,
  Upload,
  HelpCircle,
  Image as ImageIcon,
  Save,
} from "lucide-react";
import "katex/dist/katex.min.css";
import TocBuilder, { type PickTarget, type TocData } from "@/components/md-viewer/TocBuilder";
import MDFileGenModal from "@/components/md-viewer/MDFileGenModal";
import ConceptFormModal, { cacheNotice } from "@/components/ConceptFormModal";
import { CONCEPT_DRAFT_MAX_CHARS, conceptDraftFromMd } from "@/lib/conceptDraft";
import { DocListBar, DirectFilesBar, type DocEntry, type DirectEntry } from "@/components/md-viewer/DocBars";
import { SAMPLE_MD_MATH } from "@/components/md-viewer/sampleMd";
import { MdRenderedView, MD_MOUNT_BATCH, initialMountCount } from "@/components/md-viewer/MdRender";
import ImageSourceModal from "@/components/md-viewer/ImageSourceModal";
import GroupedPipelineBar from "@/components/md-viewer/GroupedPipelineBar";
import { pickLocalMdFileWithHandle, writeToLocalFileHandle, type WritableFileHandle } from "@/lib/localFileAccess";
import { COMIC_KIND_LABELS, defaultMdFileName } from "@/lib/comicPrompts";
import { commentaryList, stripExt } from "@/lib/toc";
import { lineStartOffset, sliceLines, stripImageLinkPaths, extractRemoteImageUrls, splitMdChunks, directMdKeyOf } from "@/lib/mdViewer";
import { repairMathEscapes } from "@/lib/mathRepair";



const DOC_PAGE_SIZE = 10;
const EMPTY_TOC: TocData = { bookTitle: "", chapters: [] };

// /api/docs?id= 의 페이지 TOC (라인 TOC 의 초기 단원 구조로만 쓴다)
type PageToc = {
  chapters?: {
    chapterId?: string;
    chapterTitle?: string;
    sections?: { sectionId?: string; sectionTitle?: string; items?: { name?: string }[] }[];
  }[];
};

// 라인 TOC 가 아직 없으면 페이지 TOC 의 단원 구조를 가져와 라인만 비운 채 시작한다
function seedLineToc(pageToc: PageToc | null, bookTitle: string, mdKey: string): TocData {
  return {
    bookTitle,
    mdKey,
    chapters: (pageToc?.chapters ?? []).map((ch) => ({
      chapterId: ch.chapterId ?? "",
      chapterTitle: ch.chapterTitle ?? "",
      startLine: 0,
      endLine: 0,
      sections: (ch.sections ?? []).map((sec) => ({
        sectionId: sec.sectionId ?? "",
        sectionTitle: sec.sectionTitle ?? "",
        startLine: 0,
        endLine: 0,
        items: (sec.items ?? []).map((it) => ({ name: it.name ?? "", startLine: 0, endLine: 0 })),
      })),
    })),
  };
}

// 로컬 파일/URL/샘플: 파일 stem 제목의 대단원 하나(1 ~ 총 줄 수)로 시작
function localLineToc(fileName: string, content: string): TocData {
  const stem = fileName.replace(/\.[^.]+$/, "") || fileName;
  return {
    bookTitle: stem,
    mdKey: undefined,
    chapters: [
      { chapterId: "1", chapterTitle: stem, startLine: 1, endLine: content ? content.split("\n").length : 0, sections: [] },
    ],
  };
}

export default function MdViewerPage() {
  const [mdContent, setMdContent] = useState<string>(SAMPLE_MD_MATH);
  const [urlInput, setUrlInput] = useState<string>("");
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [loadedFileName, setLoadedFileName] = useState<string>("sample-math.md");
  const [activeGroupedName, setActiveGroupedName] = useState<string | null>(null);
  const [editableSource, setEditableSource] = useState<"local" | "grouped" | null>(null);
  const [savedOriginContent, setSavedOriginContent] = useState<string | null>(null);
  const [savingOrigin, setSavingOrigin] = useState<boolean>(false);
  const localFileHandleRef = useRef<WritableFileHandle | null>(null);
  const [isImageModalOpen, setIsImageModalOpen] = useState<boolean>(false);
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" | "info" } | null>(null);
  const [directEntries, setDirectEntries] = useState<DirectEntry[]>([]);
  const [directLoading, setDirectLoading] = useState<boolean>(true);
  const [directPage, setDirectPage] = useState<number>(1);
  const [directTotalPages, setDirectTotalPages] = useState<number>(0);
  const [directTotal, setDirectTotal] = useState<number>(0);
  const [directChipLoadingKey, setDirectChipLoadingKey] = useState<string | null>(null);
  const [selectedDirectKey, setSelectedDirectKey] = useState<string | null>(null);
  const [entries, setEntries] = useState<DocEntry[]>([]);
  const [docsLoading, setDocsLoading] = useState<boolean>(true);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [totalPages, setTotalPages] = useState<number>(0);
  const [totalItems, setTotalItems] = useState<number>(0);
  const [chipLoadingId, setChipLoadingId] = useState<string | null>(null);
  const [selectedEntry, setSelectedEntry] = useState<DocEntry | null>(null);
  const [docKind, setDocKind] = useState<"main" | "commentary">("main");
  const [kindLoading, setKindLoading] = useState<"main" | "commentary" | null>(null);
  const [activeMdKey, setActiveMdKey] = useState<string | null>(null);
  const [lineToc, setLineToc] = useState<TocData>(EMPTY_TOC);
  const [savingLineToc, setSavingLineToc] = useState<boolean>(false);
  const [savingMd, setSavingMd] = useState<boolean>(false);
  const [pickTarget, setPickTarget] = useState<PickTarget | null>(null);
  const [jumpLine, setJumpLine] = useState<{ line: number; content: string } | null>(null);
  const searchCursorRef = useRef<{ title: string; line: number } | null>(null);
  const [rangeMode, setRangeMode] = useState<boolean>(false);
  const [conceptDraft, setConceptDraft] = useState<{ title: string; statement: string } | null>(null);
  const [mdGen, setMdGen] = useState<{ markdown: string; imageUrls: string[]; from: number; to: number } | null>(null);
  const [anchorState, setAnchorState] = useState<{ start: number; end: number; content: string } | null>(null);
  const [docVersion, setDocVersion] = useState<number>(0);
  const docView = useMemo(() => ({ text: mdContent, version: docVersion }), [mdContent, docVersion]);
  const deferredDoc = useDeferredValue(docView);
  const viewerText = deferredDoc.text;
  const viewerVersion = deferredDoc.version;
  const chunks = useMemo(() => splitMdChunks(viewerText), [viewerText]);
  const totalLines = chunks.length ? chunks[chunks.length - 1].endLine : 0;
  const [mountState, setMountState] = useState<{ version: number; count: number }>({ version: -1, count: 0 });
  if (mountState.version !== viewerVersion) {
    setMountState({ version: viewerVersion, count: initialMountCount(chunks) });
  }
  const mountedCount = mountState.version === viewerVersion ? Math.min(mountState.count, chunks.length) : 0;
  const anchor = anchorState && anchorState.content === viewerText ? anchorState : null;
  const viewerRef = useRef<HTMLDivElement>(null);
  // 백슬래시가 풀려 깨진 수식 명령 감지 (닫으면 그 문서에서는 다시 알리지 않는다)
  const mathRepair = useMemo(() => repairMathEscapes(viewerText), [viewerText]);
  const [repairDismissedVersion, setRepairDismissedVersion] = useState<number>(-1);
  const showMathRepair = mathRepair.commands.length > 0 && repairDismissedVersion !== viewerVersion;
  const [directSaving, setDirectSaving] = useState<number>(0);

  // 나머지 청크를 idle 시간에 이어서 마운트
  useEffect(() => {
    if (mountedCount >= chunks.length) return;
    const step = () =>
      setMountState((st) => ({ ...st, count: Math.min(st.count + MD_MOUNT_BATCH, chunks.length) }));
    if (typeof window.requestIdleCallback === "function") {
      const id = window.requestIdleCallback(step, { timeout: 200 });
      return () => window.cancelIdleCallback(id);
    }
    const id = setTimeout(step, 16);
    return () => clearTimeout(id);
  }, [mountedCount, chunks.length]);

  // anchor 강조: 마크다운 트리를 다시 렌더링하지 않고 DOM 속성으로 표시
  useEffect(() => {
    const root = viewerRef.current;
    if (!root) return;
    root.querySelectorAll('[data-testid="md-line-number"][data-anchor]').forEach((el) => el.removeAttribute("data-anchor"));
    if (!anchor) return;
    root
      .querySelectorAll(`[data-testid="md-line-number"][data-line-start="${anchor.start}"][data-line-end="${anchor.end}"]`)
      .forEach((el) => el.setAttribute("data-anchor", "true"));
  }, [anchor, mountedCount]);

  const mdContentRef = useRef(mdContent);
  useEffect(() => {
    mdContentRef.current = mdContent;
  }, [mdContent]);

  const replaceDoc = (content: string) => {
    setMdContent(content);
    setDocVersion((v) => v + 1);
  };

  const fileInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const showToast = useCallback((message: string, type: "success" | "error" | "info" = "info") => {
    setToast({ message, type });
    setTimeout(() => {
      setToast((prev) => (prev?.message === message ? null : prev));
    }, 3500);
  }, []);

  // 문서 목록(kind='main') 페이지 조회
  const loadDocPage = useCallback(
    async (page: number) => {
      setDocsLoading(true);
      try {
        const res = await fetch(`/api/docs?page=${page}&page_size=${DOC_PAGE_SIZE}`);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = (await res.json()) as { entries: DocEntry[]; page: number; total: number; total_pages: number };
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
    // 마운트 직후 첫 페이지: 동기 setState 를 피하려고 한 틱 미룬다
    const t = setTimeout(() => void loadDocPage(1), 0);
    return () => clearTimeout(t);
  }, [loadDocPage]);

  // 직접 로드한 파일 목록 페이지 조회
  const loadDirectPage = useCallback(
    async (page: number) => {
      setDirectLoading(true);
      try {
        const res = await fetch(`/api/md-viewer/direct-files?page=${page}`);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = (await res.json()) as { entries: DirectEntry[]; page: number; total: number; total_pages: number };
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

  // 파일 선택/URL Load 로 연 문서를 저장소에 저장 (화면 표시를 막지 않는다)
  const saveDirect = async (fileName: string, content: string, sourceUrl?: string) => {
    setDirectSaving((n) => n + 1);
    try {
      const res = await fetch("/api/md-viewer/direct-files", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(sourceUrl ? { fileName, content, sourceUrl } : { fileName, content }),
      });
      if (!res.ok) {
        const errJson = await res.json().catch(() => ({}));
        throw new Error(errJson.error || `HTTP ${res.status}`);
      }
      const { entry, content: savedContent, images } = (await res.json()) as {
        entry: DirectEntry;
        content?: string;
        images?: { total: number; migrated: number; failed: { url: string; error: string }[] };
      };
      const changed = typeof savedContent === "string" && savedContent !== content;
      if (changed && mdContentRef.current === content) replaceDoc(savedContent);
      setSelectedDirectKey(entry.key);
      void loadDirectPage(1);
      const migrated = images && images.total > 0 ? ` 이미지 ${images.migrated}/${images.total}개를 저장소로 옮겼습니다.` : "";
      showToast(`'${entry.name}' 저장소(direct-md-files)에 저장했습니다.${migrated}`, "success");
      if (changed && mdContentRef.current !== content && mdContentRef.current !== savedContent) {
        showToast("이미지 링크가 바뀐 본문은 저장소에 저장되었습니다. 칩을 눌러 다시 불러오세요.", "info");
      }
      if (images && images.failed.length > 0) {
        showToast(`'${entry.name}' 저장, 이미지 ${images.failed.length}개 옮기기 실패`, "error");
      }
    } catch (err: unknown) {
      showToast(`저장소 저장 실패: ${err instanceof Error ? err.message : "알 수 없는 오류"}`, "error");
    } finally {
      setDirectSaving((n) => n - 1);
    }
  };

  // 깨진 수식 복구: 화면과 직접 로드 저장본만 고친다. PC 원본과 문서목록 원본은 사용자가 저장할 때만 바뀐다
  const handleRepairMath = () => {
    const { text, commands } = repairMathEscapes(mdContent);
    if (commands.length === 0) return;
    replaceDoc(text);
    if (!activeMdKey && text.split("\n").length !== mdContent.split("\n").length) loadLocalToc(loadedFileName, text);
    showToast(`깨진 수식 명령 ${commands.length}곳을 복구했습니다.`, "success");
    if (!activeMdKey && loadedFileName && selectedDirectKey === directMdKeyOf(loadedFileName)) {
      void saveDirect(loadedFileName, text);
    }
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
      clearSelection();
      loadLocalToc(entry.name, content);
      setSelectedDirectKey(entry.key);
      showToast(`'${entry.name}' 저장소에서 로드 완료! (${content.length.toLocaleString()} 자)`, "success");
    } catch (err: unknown) {
      showToast(`저장소 로드 오류: ${err instanceof Error ? err.message : "알 수 없는 오류"}`, "error");
    } finally {
      setDirectChipLoadingKey(null);
    }
  };

  // 문서 목록이 아닌 경로(파일/URL/샘플/초기화)로 문서를 바꾸면 선택을 푼다
  const clearSelection = () => {
    setSelectedEntry(null);
    setActiveMdKey(null);
    setDocKind("main");
  };

  const loadLocalToc = (fileName: string, content: string) => {
    setLineToc(localLineToc(fileName, content));
    setPickTarget(null);
    setAnchorState(null);
  };

  const fetchMdText = async (mdKey: string) => {
    const res = await fetch(`/api/md-viewer/file?key=${encodeURIComponent(mdKey)}`);
    if (!res.ok) {
      const errJson = await res.json().catch(() => ({}));
      throw new Error(errJson.error || `HTTP ${res.status}`);
    }
    return res.text();
  };

  // 라인 TOC: 저장본 → 없으면 페이지 TOC 구조로 시작
  const loadLineTocFor = async (entry: DocEntry, mdKey: string, stem: string, knownPageToc?: PageToc | null) => {
    let toc: TocData | null = null;
    try {
      const tr = await fetch(`/api/md-viewer/toc?key=${encodeURIComponent(mdKey)}`);
      if (tr.ok) toc = ((await tr.json()) as { toc: TocData | null }).toc;
    } catch {
      toc = null;
    }
    if (!toc) {
      let pageToc: PageToc | null = knownPageToc ?? null;
      if (!pageToc) {
        try {
          const pr = await fetch(`/api/docs?id=${encodeURIComponent(entry.id)}`);
          if (pr.ok) pageToc = (await pr.json()) as PageToc;
        } catch {
          pageToc = null;
        }
      }
      toc = seedLineToc(pageToc, stem, mdKey);
    }
    setLineToc(toc);
  };

  // 본문(main) / 해설(commentary) MD 를 불러온다. 성공하면 true
  const loadEntryDoc = async (entry: DocEntry, kind: "main" | "commentary") => {
    const mainStem = entry.main_stem || entry.name;
    let stem = mainStem;
    let pageToc: PageToc | null = null;
    if (kind === "commentary") {
      const pr = await fetch(`/api/docs?id=${encodeURIComponent(entry.id)}`);
      if (!pr.ok) throw new Error(`HTTP ${pr.status}`);
      pageToc = (await pr.json()) as PageToc;
      stem = stripExt(commentaryList(pageToc as Parameters<typeof commentaryList>[0])[0] || "");
      if (!stem) {
        showToast(`해설 문서가 없습니다. (${mainStem})`, "error");
        return false;
      }
    }
    const label = kind === "commentary" ? "해설 " : "";
    const logRes = await fetch(`/api/dictionary/mathpix?bookStem=${encodeURIComponent(stem)}`);
    if (!logRes.ok) throw new Error(`HTTP ${logRes.status}`);
    const { log } = (await logRes.json()) as { log: { status: string; md_key: string | null } | null };
    if (!log || log.status !== "saved" || !log.md_key) {
      showToast(`저장된 ${label}MD 가 없습니다. (${stem})`, "error");
      return false;
    }
    const mdKey = log.md_key;
    const content = await fetchMdText(mdKey);
    const fileName = mdKey.split("/").pop() || mdKey;
    replaceDoc(content);
    setLoadedFileName(fileName);
    setSelectedEntry(entry);
    setActiveMdKey(mdKey);
    setSelectedDirectKey(null);
    setDocKind(kind);
    setPickTarget(null);
    setAnchorState(null);
    if (kind === "commentary") setRangeMode(false);
    showToast(
      kind === "commentary"
        ? `'${fileName}' 해설 문서 로드 완료! (${content.length.toLocaleString()} 자)`
        : `'${fileName}' 저장소에서 로드 완료! (${content.length.toLocaleString()} 자)`,
      "success",
    );
    await loadLineTocFor(entry, mdKey, stem, pageToc);
    return true;
  };

  const handleSelectEntry = async (entry: DocEntry) => {
    if (selectedEntry?.id === entry.id) {
      clearSelection();
      return;
    }
    setChipLoadingId(entry.id);
    try {
      await loadEntryDoc(entry, "main");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "파일 조회 실패";
      showToast(`저장소 로드 오류: ${msg}`, "error");
    } finally {
      setChipLoadingId(null);
    }
  };

  const handleSelectKind = async (kind: "main" | "commentary") => {
    if (!selectedEntry || kind === docKind || chipLoadingId || kindLoading) return;
    setKindLoading(kind);
    try {
      await loadEntryDoc(selectedEntry, kind);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "파일 조회 실패";
      showToast(kind === "commentary" ? `해설 문서 로드 오류: ${msg}` : `저장소 로드 오류: ${msg}`, "error");
    } finally {
      setKindLoading(null);
    }
  };

  const saveLineToc = async () => {
    if (!activeMdKey) return;
    setSavingLineToc(true);
    try {
      const res = await fetch("/api/md-viewer/toc", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key: activeMdKey, toc: lineToc }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
      showToast(`라인 TOC 저장 완료: ${data.tocKey}`, "success");
    } catch (err: unknown) {
      showToast(`라인 TOC 저장 실패: ${err instanceof Error ? err.message : String(err)}`, "error");
    } finally {
      setSavingLineToc(false);
    }
  };

  const handlePickTarget = (target: PickTarget | null) => {
    setPickTarget(target);
    if (target) {
      setRangeMode(false);
      setAnchorState(null);
    }
  };

  const patchTargetLines = (target: PickTarget, startLine: number, endLine: number) =>
    setLineToc((t) => ({
      ...t,
      chapters: t.chapters.map((ch, ci) => {
        if (ci !== target.ci) return ch;
        if (target.si === undefined) return { ...ch, startLine, endLine };
        return {
          ...ch,
          sections: ch.sections.map((sec, si) => (si === target.si ? { ...sec, startLine, endLine } : sec)),
        };
      }),
    }));

  // 그 라인을 담은 블록(없으면 뒤 첫 블록)을 가운데로 스크롤. 아직 마운트되지 않은 청크는 먼저 마운트
  const scrollToLine = (line: number) => {
    if (chunks.length === 0) return;
    let idx = chunks.findIndex((c) => c.startLine <= line && line <= c.endLine);
    if (idx < 0) idx = chunks.findIndex((c) => c.startLine >= line);
    if (idx < 0) idx = chunks.length - 1;
    if (idx >= mountedCount) setMountState((st) => ({ ...st, count: Math.max(st.count, idx + 1) }));
    setJumpLine({ line, content: viewerText });
  };

  useEffect(() => {
    if (!jumpLine || jumpLine.content !== viewerText) return;
    const root = viewerRef.current;
    if (!root) return;
    const blocks = Array.from(root.querySelectorAll<HTMLElement>(".md-line-block[data-line-start]"));
    const at = (b: HTMLElement) => [Number(b.dataset.lineStart), Number(b.dataset.lineEnd)];
    let el = blocks.find((b) => at(b)[0] <= jumpLine.line && jumpLine.line <= at(b)[1]);
    if (!el) el = blocks.find((b) => at(b)[0] >= jumpLine.line);
    // 해당 청크가 아직 마운트 전이면 다음 마운트 후 다시 시도
    if (!el) return;
    setJumpLine(null);
    el.scrollIntoView({ block: "center" });
  }, [jumpLine, viewerText, mountedCount]);

  // 대단원 번호 라벨 클릭: 편집기 내용에서 제목이 든 줄을 찾아 스크롤 (같은 제목이면 다음 일치로)
  const searchTitle = (title: string) => {
    const needle = title.normalize("NFC").toLowerCase();
    if (!needle) return;
    const lines = mdContent.split("\n").map((l) => l.normalize("NFC").toLowerCase());
    const prev = searchCursorRef.current;
    const from = prev && prev.title === title ? prev.line : 0;
    let found = -1;
    for (let i = from; i < lines.length; i++) if (lines[i].includes(needle)) { found = i; break; }
    if (found < 0 && from > 0) {
      for (let i = 0; i < from; i++) if (lines[i].includes(needle)) { found = i; break; }
    }
    if (found < 0) {
      searchCursorRef.current = null;
      showToast(`'${title}' 를 찾을 수 없습니다.`, "error");
      return;
    }
    searchCursorRef.current = { title, line: found + 1 };
    scrollToLine(found + 1);
  };

  // 뷰어 라인넘버 클릭: 범위 선택 모드면 복사, 아니면 편집기 커서 이동
  const handleLineClick = useCallback(
    (start: number, end: number) => {
      if (pickTarget) {
        if (!anchor) {
          setAnchorState({ start, end, content: viewerText });
          patchTargetLines(pickTarget, start, end);
          return;
        }
        const from = Math.min(anchor.start, start);
        const to = Math.max(anchor.end, end);
        patchTargetLines(pickTarget, from, to);
        setAnchorState(null);
        setPickTarget(null);
        showToast(`라인 지정: L${from} ~ L${to}`, "success");
        return;
      }
      if (rangeMode) {
        if (!anchor) {
          setAnchorState({ start, end, content: viewerText });
          showToast(`시작 ${start}행 선택 — 끝 라인을 클릭하세요`, "info");
          return;
        }
        const l1 = Math.min(anchor.start, start);
        const l2 = Math.max(anchor.end, end);
        setAnchorState(null);
        const raw = sliceLines(viewerText, l1, l2);
        setMdGen({ markdown: stripImageLinkPaths(raw), imageUrls: extractRemoteImageUrls(raw), from: l1, to: l2 });
        return;
      }
      const ta = textareaRef.current;
      if (!ta) return;
      const o = lineStartOffset(viewerText, start);
      ta.focus();
      ta.setSelectionRange(o, o);
      const lh = parseFloat(getComputedStyle(ta).lineHeight) || 20;
      ta.scrollTop = Math.max(0, (start - 1) * lh - ta.clientHeight / 3);
    },
    [pickTarget, rangeMode, anchor, viewerText, showToast],
  );

  // 개념 등록 모달을 연다: 편집기에서 선택한 부분, 없으면 문서 전체(너무 길면 빈 양식)로 채운다
  const openConceptForm = () => {
    const ta = textareaRef.current;
    const picked = ta ? ta.value.slice(ta.selectionStart, ta.selectionEnd) : "";
    const whole = mdContent !== SAMPLE_MD_MATH && mdContent.length <= CONCEPT_DRAFT_MAX_CHARS ? mdContent : "";
    setConceptDraft(conceptDraftFromMd(picked.trim() ? picked : whole));
  };

  const handleViewerClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const btn = (e.target as HTMLElement).closest<HTMLElement>('[data-testid="md-line-number"]');
    if (!btn) return;
    handleLineClick(Number(btn.dataset.lineStart), Number(btn.dataset.lineEnd));
  };

  // 1. 파일 선택 핸들러
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const fileName = file.name;
    const reader = new FileReader();

    reader.onload = (event) => {
      const content = event.target?.result as string;
      if (typeof content === "string") {
        replaceDoc(content);
        setLoadedFileName(fileName);
        setActiveGroupedName(null);
        localFileHandleRef.current = null;
        setEditableSource("local");
        setSavedOriginContent(content);
        clearSelection();
        loadLocalToc(fileName, content);
        showToast(`'${fileName}' 파일을 불러왔습니다. (${content.length.toLocaleString()} 자)`, "success");
        void saveDirect(fileName, content);
      }
    };

    reader.onerror = () => {
      showToast("파일을 읽는 중 오류가 발생했습니다.", "error");
    };

    reader.readAsText(file);
    // 동일 파일 재선택 가능하도록 초기화
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const triggerFileSelect = async () => {
    const picked = await pickLocalMdFileWithHandle();
    if (picked === "cancelled") return;
    if (picked) {
      replaceDoc(picked.content);
      setLoadedFileName(picked.fileName);
      setActiveGroupedName(null);
      localFileHandleRef.current = picked.handle;
      setEditableSource("local");
      setSavedOriginContent(picked.content);
      clearSelection();
      loadLocalToc(picked.fileName, picked.content);
      showToast(`'${picked.fileName}' 파일을 불러왔습니다. (${picked.content.length.toLocaleString()} 자)`, "success");
      void saveDirect(picked.fileName, picked.content);
      return;
    }
    fileInputRef.current?.click();
  };

  // 원본 파일로 재저장 ('파일 선택' / 'Grouped File 선택'으로 로드된 파일 대상)
  const isOriginDirty = editableSource !== null && savedOriginContent !== null && mdContent !== savedOriginContent;
  const handleSaveOrigin = async () => {
    if (!editableSource) {
      showToast("'파일 선택' 또는 'Grouped File 선택'으로 로드된 파일만 원본 저장할 수 있습니다.", "info");
      return;
    }
    setSavingOrigin(true);
    try {
      // 1) File System Access handle 이 있으면 로컬 원본 파일에 직접 덮어쓰기
      if (localFileHandleRef.current) {
        await writeToLocalFileHandle(localFileHandleRef.current, mdContent);
        setSavedOriginContent(mdContent);
        showToast(`원본 파일 '${localFileHandleRef.current.name}'에 저장했습니다.`, "success");
        return;
      }
      // 2) docs/ontology/qa-groups/ 워크스페이스 Grouped 파일이면 서버 API 로 원본 덮어쓰기
      if (activeGroupedName) {
        const res = await fetch("/api/md-viewer/grouped-files", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name: activeGroupedName, content: mdContent }),
        });
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
        setSavedOriginContent(mdContent);
        showToast(`원본 '${activeGroupedName}'에 저장했습니다.`, "success");
        return;
      }
      // 3) File System Access 미지원 브라우저 폴백: 동일 파일명으로 다운로드 저장
      const blob = new Blob([mdContent], { type: "text/markdown;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = loadedFileName || "document.md";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      setSavedOriginContent(mdContent);
      showToast(`'${a.download}' 파일로 저장(다운로드)했습니다.`, "success");
    } catch (err) {
      showToast(`원본 저장 실패: ${err instanceof Error ? err.message : String(err)}`, "error");
    } finally {
      setSavingOrigin(false);
    }
  };

  // 2. URL Load 핸들러
  const handleLoadUrl = async () => {
    const trimmed = urlInput.trim();
    if (!trimmed) {
      showToast("MD 파일 주소(URL)를 입력해주세요.", "error");
      return;
    }

    setIsLoading(true);
    try {
      let content = "";
      let sourceName = "";

      try {
        const parsedUrl = new URL(trimmed);
        sourceName = parsedUrl.pathname.split("/").pop() || "downloaded.md";
      } catch {
        sourceName = "downloaded.md";
      }

      // 1단계: 직접 fetch 시도
      let success = false;
      try {
        const directResp = await fetch(trimmed, { method: "GET" });
        if (directResp.ok) {
          content = await directResp.text();
          success = true;
        }
      } catch {
        // CORS 또는 직접 호출 차단 시 프록시 fallback
        success = false;
      }

      // 2단계: 프록시 API fallback (/api/proxy-md?url=...)
      if (!success) {
        const proxyResp = await fetch(`/api/proxy-md?url=${encodeURIComponent(trimmed)}`);
        if (!proxyResp.ok) {
          const errJson = await proxyResp.json().catch(() => ({}));
          throw new Error(errJson.error || `HTTP ${proxyResp.status} 다운로드 실패`);
        }
        content = await proxyResp.text();
      }

      replaceDoc(content);
      setLoadedFileName(sourceName);
      clearSelection();
      loadLocalToc(sourceName, content);
      showToast(`'${sourceName}' URL로부터 로드 완료! (${content.length.toLocaleString()} 자)`, "success");
      void saveDirect(sourceName, content, trimmed);
    } catch (err: unknown) {
      const errMsg = err instanceof Error ? err.message : "파일 다운로드 실패";
      showToast(`다운로드 오류: ${errMsg}`, "error");
    } finally {
      setIsLoading(false);
    }
  };

  // 로컬 파일 다운로드
  const handleDownload = () => {
    const blob = new Blob([mdContent], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = loadedFileName || "document.md";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast(`'${a.download}' 파일로 다운로드되었습니다.`, "success");
  };

  // 업로드: 문서목록 문서는 원본 키 덮어쓰기, 그 외는 direct-md-files 에 저장
  const handleUpload = async () => {
    const content = mdContent;
    const payload = activeMdKey
      ? { key: activeMdKey, content }
      : { fileName: loadedFileName || "document.md", content };
    setSavingMd(true);
    try {
      const res = await fetch("/api/md-viewer/file", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
      if (activeMdKey) {
        showToast(`'${activeMdKey.split("/").pop()}' 저장소 파일을 갱신했습니다.`, "success");
      } else {
        showToast(`'${data.key}' 에 업로드했습니다.`, "success");
      }
    } catch (err: unknown) {
      showToast(`업로드 실패: ${err instanceof Error ? err.message : String(err)}`, "error");
    } finally {
      setSavingMd(false);
    }
  };

  // 내용 초기화
  const handleClear = () => {
    if (window.confirm("편집기 내용을 모두 비우시겠습니까?")) {
      replaceDoc("");
      setLoadedFileName("");
      setActiveGroupedName(null);
      setEditableSource(null);
      setSavedOriginContent(null);
      localFileHandleRef.current = null;
      clearSelection();
      setSelectedDirectKey(null);
      loadLocalToc("", "");
      showToast("내용이 초기화되었습니다.", "info");
    }
  };

  // 샘플 수식 로드
  const handleLoadSample = () => {
    replaceDoc(SAMPLE_MD_MATH);
    setLoadedFileName("sample-math.md");
    setActiveGroupedName(null);
    setEditableSource(null);
    setSavedOriginContent(null);
    localFileHandleRef.current = null;
    clearSelection();
    setSelectedDirectKey(null);
    loadLocalToc("sample-math.md", SAMPLE_MD_MATH);
    showToast("샘플 수식 Markdown을 불러왔습니다.", "success");
  };

  // 수식 템플릿 삽입 도우미
  const insertSnippet = (snippet: string) => {
    const textarea = textareaRef.current;
    if (!textarea) {
      setMdContent((prev) => prev + "\n" + snippet);
      return;
    }
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const current = mdContent;
    const next = current.substring(0, start) + snippet + current.substring(end);
    setMdContent(next);

    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(start + snippet.length, start + snippet.length);
    }, 0);
  };

  // 통계 계산 (줄 수, 단어 수, 글자 수)
  const stats = useMemo(() => {
    const lines = viewerText ? viewerText.split("\n").length : 0;
    const chars = viewerText.length;
    const mathBlocks = (viewerText.match(/\$\$[\s\S]*?\$\$/g) || []).length;
    const inlineMath = (viewerText.match(/(?<!\$)\$(?!\$)[\s\S]*?(?<!\$)\$(?!\$)/g) || []).length;
    return { lines, chars, mathBlocks, inlineMath };
  }, [viewerText]);

  return (
    <div className="flex flex-col h-screen bg-[#0b0f19] text-[#f3f4f6] font-sans antialiased overflow-hidden">
      <AppHeader subtitle="Markdown & LaTeX 수식 뷰어" />

      {/* Toast 알림 */}
      <ImageSourceModal isOpen={isImageModalOpen} onClose={() => setIsImageModalOpen(false)} onNotify={showToast} />
      {conceptDraft && (
        <ConceptFormModal
          initialTitle={conceptDraft.title}
          initialStatement={conceptDraft.statement}
          onClose={() => setConceptDraft(null)}
          onSaved={(r, title) => {
            setConceptDraft(null);
            const notice = cacheNotice(r);
            showToast(`개념 '${title}'(#${r.conceptId})을 등록했습니다.${notice}`, notice ? "info" : "success");
          }}
        />
      )}
      <MDFileGenModal
        isOpen={!!mdGen}
        markdown={mdGen?.markdown ?? ""}
        imageUrls={mdGen?.imageUrls ?? []}
        defaultFileName={defaultMdFileName(loadedFileName, mdGen?.from ?? 0, mdGen?.to ?? 0)}
        rangeLabel={`L${mdGen?.from ?? 0} ~ L${mdGen?.to ?? 0}`}
        onClose={() => setMdGen(null)}
        onDone={({ fileName, kind, copied, images }) => {
          if (images.failed > 0) {
            showToast(`'${fileName}' 다운로드 완료, 이미지 ${images.ok}/${images.total}개 다운로드(실패 ${images.failed}개)`, "error");
            return;
          }
          const suffix = images.total > 0 ? ` 이미지 ${images.ok}개 다운로드.` : "";
          if (copied) showToast(`'${fileName}' 다운로드, '${COMIC_KIND_LABELS[kind]}' 콘티 프롬프트를 클립보드에 복사했습니다.${suffix}`, "success");
          else showToast(`'${fileName}' 다운로드 완료, 프롬프트 클립보드 복사 실패${suffix}`, "error");
        }}
      />
      {toast && (
        <div className="fixed top-16 right-6 z-50 animate-in fade-in slide-in-from-top-3 duration-200">
          <div
            className={`flex items-center gap-2.5 px-4 py-2.5 rounded-xl shadow-2xl border text-xs font-medium backdrop-blur-md ${
              toast.type === "success"
                ? "bg-emerald-950/80 border-emerald-500/40 text-emerald-200"
                : toast.type === "error"
                ? "bg-red-950/80 border-red-500/40 text-red-200"
                : "bg-blue-950/80 border-blue-500/40 text-blue-200"
            }`}
          >
            {toast.type === "success" ? (
              <Check className="w-4 h-4 text-emerald-400 shrink-0" />
            ) : toast.type === "error" ? (
              <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
            ) : (
              <HelpCircle className="w-4 h-4 text-blue-400 shrink-0" />
            )}
            <span>{toast.message}</span>
          </div>
        </div>
      )}

      <main className="flex-1 flex flex-col p-4 md:p-6 gap-4 overflow-hidden">
        {/* 상단 문서 Pagination 버튼 그룹 */}
        <DocListBar
          entries={entries} loading={docsLoading} selectedId={selectedEntry?.id ?? null} chipLoadingId={chipLoadingId} onSelect={handleSelectEntry}
          showKinds={!!selectedEntry} docKind={docKind} kindLoading={kindLoading} onSelectKind={handleSelectKind}
          totalItems={totalItems} currentPage={currentPage} totalPages={totalPages} onPage={loadDocPage}
        />
        <DirectFilesBar
          entries={directEntries} loading={directLoading} selectedKey={selectedDirectKey} chipLoadingKey={directChipLoadingKey} onSelect={handleSelectDirect}
          total={directTotal} page={directPage} totalPages={directTotalPages} onPage={loadDirectPage}
        />

        {/* Grouped File 선택 & 만화 생성·게시 자동화 파이프라인 바 */}
        <GroupedPipelineBar
          mdContent={mdContent}
          loadedFileName={loadedFileName}
          activeGroupedName={activeGroupedName}
          onSelectGroupedFile={(fileName, content, isWorkspaceFile, fileHandle) => {
            replaceDoc(content);
            setLoadedFileName(fileName);
            setActiveGroupedName(isWorkspaceFile ? fileName : null);
            localFileHandleRef.current = fileHandle ?? null;
            setEditableSource("grouped");
            setSavedOriginContent(content);
            clearSelection();
            setSelectedDirectKey(null);
            loadLocalToc(fileName, content);
          }}
          onNotify={showToast}
        />

        {/* ======================================================== */}
        {/* 1. 상위 한 줄: [파일 선택] (md file url text input) [Load] */}
        {/* ======================================================== */}
        <section className="glass p-3 rounded-2xl border border-white/10 flex flex-wrap items-center gap-2.5 shrink-0 shadow-lg">
          {/* 파일 선택 버튼 (숨김 input 트리거) */}
          <input
            ref={fileInputRef}
            type="file"
            accept=".md,.markdown,.txt,text/markdown,text/plain"
            onChange={handleFileChange}
            className="hidden"
          />
          <button
            type="button"
            onClick={triggerFileSelect}
            className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 active:scale-95 text-white font-bold text-xs rounded-xl shadow-md shadow-orange-500/20 transition-all cursor-pointer select-none"
            title="로컬 컴퓨터에서 .md 또는 .txt 파일을 선택하여 로드합니다."
          >
            <FolderOpen className="w-4 h-4" />
            <span>파일 선택</span>
          </button>

          {/* 로드된 파일명 표시 뱃지 */}
          {loadedFileName && (
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-xs font-mono text-gray-300 max-w-[220px] truncate">
              <FileCode className="w-3.5 h-3.5 text-orange-400 shrink-0" />
              <span className="truncate" title={loadedFileName}>
                {loadedFileName}
              </span>
            </div>
          )}

          {/* 구분자 */}
          <div className="hidden sm:block h-6 w-px bg-white/10 mx-1" />

          {/* md file url text input */}
          <div className="flex-1 min-w-[240px] flex items-center relative">
            <input
              type="text"
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleLoadUrl()}
              placeholder="MD 파일 URL 입력 (예: https://raw.githubusercontent.com/... 또는 S3/API 주소)"
              className="w-full bg-[#121824] border border-white/10 focus:border-orange-500/80 focus:ring-1 focus:ring-orange-500/40 rounded-xl px-3.5 py-2 text-xs font-mono text-gray-200 placeholder:text-gray-500 outline-none transition-all"
            />
            {urlInput && (
              <button
                type="button"
                onClick={() => setUrlInput("")}
                className="absolute right-2.5 text-gray-400 hover:text-white text-xs p-1"
                title="입력 지우기"
              >
                ✕
              </button>
            )}
          </div>

          {/* Load 버튼 */}
          <button
            type="button"
            onClick={handleLoadUrl}
            disabled={isLoading}
            className="flex items-center gap-2 px-5 py-2 bg-blue-600 hover:bg-blue-500 disabled:bg-blue-900/60 disabled:cursor-not-allowed active:scale-95 text-white font-bold text-xs rounded-xl shadow-md shadow-blue-500/20 transition-all cursor-pointer select-none"
            title="입력된 URL의 마크다운 파일을 다운로드하여 편집기에 불러옵니다."
          >
            {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
            <span>{isLoading ? "로드 중..." : "Load"}</span>
          </button>

          {/* 부가 유틸리티 버튼 모음 */}
          <div className="flex items-center gap-1.5 ml-auto">
            <button
              type="button"
              onClick={handleLoadSample}
              className="px-2.5 py-1.5 rounded-lg border border-white/10 hover:border-amber-500/40 hover:bg-amber-500/10 text-amber-300 text-xs font-medium flex items-center gap-1.5 transition-all"
              title="수식 예제가 포함된 샘플 마크다운을 불러옵니다."
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span className="hidden md:inline">샘플 수식</span>
            </button>
            <button
              type="button"
              onClick={handleUpload}
              disabled={savingMd || !mdContent.trim()}
              data-testid="md-upload"
              className="px-2.5 py-1.5 rounded-lg border border-white/10 hover:bg-white/10 text-gray-300 text-xs font-medium flex items-center gap-1.5 transition-all disabled:opacity-50"
              title={activeMdKey ? "저장소의 원본 MD 파일을 현재 내용으로 갱신" : "direct-md-files 저장소에 업로드"}
            >
              {savingMd ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
              <span className="hidden md:inline">업로드</span>
            </button>
            <button
              type="button"
              onClick={() => setIsImageModalOpen(true)}
              data-testid="md-image-source-open"
              className="px-2.5 py-1.5 rounded-lg border border-white/10 hover:bg-white/10 text-gray-300 text-xs font-medium flex items-center gap-1.5 transition-all"
              title="문서용 이미지 업로드/목록"
            >
              <ImageIcon className="w-3.5 h-3.5" />
              <span className="hidden md:inline">이미지</span>
            </button>
            <button
              type="button"
              onClick={handleDownload}
              data-testid="md-download"
              className="px-2.5 py-1.5 rounded-lg border border-white/10 hover:bg-white/10 text-gray-300 text-xs font-medium flex items-center gap-1.5 transition-all"
              title="현재 로드된 MD 파일을 로컬로 다운로드"
            >
              <Download className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Download</span>
            </button>
            <button
              type="button"
              onClick={handleClear}
              className="px-2.5 py-1.5 rounded-lg border border-white/10 hover:border-red-500/40 hover:bg-red-500/10 text-red-300 text-xs font-medium flex items-center gap-1.5 transition-all"
              title="편집기 내용 초기화"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </section>

        {/* 깨진 수식 복구 안내 */}
        {showMathRepair && (
          <div
            data-testid="math-repair-bar"
            role="status"
            className="px-4 py-2 bg-amber-500/10 border border-amber-500/30 rounded-2xl flex flex-wrap items-center gap-2 text-xs text-amber-100 shrink-0"
          >
            <AlertCircle className="w-4 h-4 text-amber-400 shrink-0" />
            <span className="flex-1 min-w-0">
              깨진 수식 명령 {mathRepair.commands.length}곳을 찾았습니다.{" "}
              <span className="font-mono text-amber-300">
                {[...new Set(mathRepair.commands)].slice(0, 6).join(" ")}
                {new Set(mathRepair.commands).size > 6 ? " …" : ""}
              </span>
            </span>
            <button
              type="button"
              data-testid="math-repair-apply"
              disabled={directSaving > 0}
              onClick={handleRepairMath}
              className="px-3 py-1 rounded-lg bg-amber-500/30 border border-amber-500/60 font-bold hover:bg-amber-500/40 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              복구
            </button>
            <button
              type="button"
              onClick={() => setRepairDismissedVersion(viewerVersion)}
              className="px-2 py-1 rounded-lg border border-white/10 text-gray-300 hover:bg-white/10"
            >
              닫기
            </button>
          </div>
        )}

        {/* ======================================================== */}
        {/* 2 & 3. 24줄 Textarea 편집기 & MD + LaTeX 수식 뷰어 영역 */}
        {/* ======================================================== */}
        <div className="flex-1 flex flex-col gap-4 min-h-0 overflow-hidden">
          {/* ---------------------------------------------------- */}
          {/* [2] 24줄 textarea 편집 가능 영역 */}
          {/* ---------------------------------------------------- */}
          <section className="glass rounded-2xl border border-white/10 flex flex-col overflow-hidden shadow-xl shrink-0 max-h-[44vh] md:max-h-[48vh]">
            {/* 편집기 헤더 바 */}
            <div className="px-4 py-2 bg-white/5 border-b border-white/5 flex items-center justify-between shrink-0 flex-wrap gap-2">
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-orange-400" />
                <span className="text-xs font-bold text-gray-200">Markdown 원문 편집기 (24줄)</span>
                <button
                  type="button"
                  data-testid="md-editor-save"
                  disabled={!editableSource || savingOrigin || !isOriginDirty}
                  onClick={() => void handleSaveOrigin()}
                  className={`flex items-center gap-1 px-2.5 py-0.5 rounded-md border text-[11px] font-semibold transition-all ${
                    isOriginDirty
                      ? "bg-emerald-500/25 border-emerald-400/60 text-emerald-200 hover:bg-emerald-500/35 cursor-pointer"
                      : "bg-white/5 border-white/10 text-gray-500 cursor-not-allowed"
                  }`}
                  title={
                    !editableSource
                      ? "'파일 선택' 또는 'Grouped File 선택'으로 연 파일에서 편집 시 활성화됩니다."
                      : isOriginDirty
                      ? "편집한 내용을 원본 파일에 다시 저장합니다."
                      : "변경된 내용이 없습니다."
                  }
                >
                  {savingOrigin ? <Loader2 className="w-3 h-3 animate-spin" /> : <Save className="w-3 h-3" />}
                  <span>저장</span>
                </button>
                <span className="text-[10px] text-gray-500 font-mono">
                  {stats.lines}줄 · {stats.chars.toLocaleString()}자 · 수식 {stats.mathBlocks + stats.inlineMath}개
                </span>
              </div>

              {/* 빠른 수식 기호 삽입 툴바 */}
              <div className="flex items-center gap-1 overflow-x-auto py-0.5">
                <span className="text-[10px] text-gray-500 font-medium mr-1 hidden sm:inline">빠른 삽입:</span>
                <button
                  type="button"
                  onClick={() => insertSnippet("$\\frac{a}{b}$")}
                  className="px-2 py-0.5 text-[10px] font-mono rounded bg-white/5 hover:bg-orange-500/20 text-orange-300 border border-white/10 transition-all"
                  title="분수 삽입"
                >
                  \frac
                </button>
                <button
                  type="button"
                  onClick={() => insertSnippet("$\\sqrt{x}$")}
                  className="px-2 py-0.5 text-[10px] font-mono rounded bg-white/5 hover:bg-orange-500/20 text-orange-300 border border-white/10 transition-all"
                  title="제곱근 삽입"
                >
                  \sqrt
                </button>
                <button
                  type="button"
                  onClick={() => insertSnippet("$$\\int_{a}^{b} f(x) \\, dx$$")}
                  className="px-2 py-0.5 text-[10px] font-mono rounded bg-white/5 hover:bg-orange-500/20 text-orange-300 border border-white/10 transition-all"
                  title="정적분 블록 삽입"
                >
                  \int
                </button>
                <button
                  type="button"
                  onClick={() => insertSnippet("$$\\sum_{k=1}^{n} a_k$$")}
                  className="px-2 py-0.5 text-[10px] font-mono rounded bg-white/5 hover:bg-orange-500/20 text-orange-300 border border-white/10 transition-all"
                  title="시그마 합 블록 삽입"
                >
                  \sum
                </button>
                <button
                  type="button"
                  onClick={() => insertSnippet("$$A = \\begin{pmatrix} a & b \\\\ c & d \\end{pmatrix}$$")}
                  className="px-2 py-0.5 text-[10px] font-mono rounded bg-white/5 hover:bg-orange-500/20 text-orange-300 border border-white/10 transition-all"
                  title="행렬 블록 삽입"
                >
                  \matrix
                </button>
              </div>
            </div>

            {/* Textarea: 24줄 지정 (rows=24) 및 실시간 동기화 */}
            <div className="flex-1 p-3 bg-[#0d1117]/90 overflow-hidden flex flex-col">
              <textarea
                ref={textareaRef}
                rows={24}
                value={mdContent}
                onChange={(e) => setMdContent(e.target.value)}
                placeholder="여기에 Markdown 내용을 입력하거나, 상단 '파일 선택' 또는 'Load' 버튼으로 문서를 불러오세요..."
                className="w-full flex-1 bg-transparent text-gray-200 font-mono text-xs leading-relaxed p-2.5 outline-none resize-none border border-white/5 rounded-xl focus:border-orange-500/40 focus:ring-1 focus:ring-orange-500/20 selection:bg-orange-500/30 overflow-y-auto"
                spellCheck={false}
              />
            </div>
          </section>

          <div className="flex-1 grid grid-cols-[minmax(0,1fr)_minmax(0,3fr)] gap-4 min-h-0">
          <div className="min-h-0 overflow-y-auto">
            <TocBuilder
              toc={lineToc}
              onChange={setLineToc}
              enabled={mdContent.trim() !== ""}
              saving={savingLineToc}
              onSave={saveLineToc}
              pickTarget={pickTarget}
              onPickTarget={handlePickTarget}
              onSearchTitle={searchTitle}
              onJumpToLine={scrollToLine}
              canSave={!!activeMdKey}
              localFileName={activeMdKey ? undefined : loadedFileName || undefined}
            />
          </div>

          {/* ---------------------------------------------------- */}
          {/* [3] Body 나머지 영역: MD Viewer (LaTeX Equation 지원) */}
          {/* ---------------------------------------------------- */}
          <section className="glass rounded-2xl border border-white/10 flex flex-col overflow-hidden shadow-xl min-h-0">
            {/* 뷰어 헤더 바 */}
            <div className="px-4 py-2 bg-white/5 border-b border-white/5 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  data-testid="concept-register-open"
                  onClick={openConceptForm}
                  title="편집기에서 선택한 부분(없으면 문서 전체)을 개념으로 등록합니다."
                  className="px-2.5 py-1 rounded-lg border border-sky-500/40 text-sky-200 hover:bg-sky-500/10 text-xs font-medium transition-all"
                >
                  개념 등록
                </button>
                <button
                  type="button"
                  aria-pressed={rangeMode}
                  onClick={() => {
                    setRangeMode((v) => !v);
                    setAnchorState(null);
                    setPickTarget(null);
                  }}
                  title="라인넘버를 두 번 클릭해 범위를 MD 파일로 만듭니다."
                  className={`px-2.5 py-1 rounded-lg border text-xs font-medium transition-all ${
                    rangeMode
                      ? "bg-emerald-500/30 border-emerald-500/60 text-emerald-100"
                      : "border-white/10 hover:bg-white/10 text-gray-300"
                  }`}
                >
                  범위 선택
                </button>
                <Sparkles className="w-4 h-4 text-emerald-400" />
                <span className="text-xs font-bold text-gray-200">Markdown & LaTeX 수식 렌더링 뷰어</span>
                <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-[10px] font-semibold text-emerald-400">
                  KaTeX Active
                </span>
              </div>
              <div className="text-[10px] text-gray-400 font-mono">실시간 자동 렌더링 중</div>
            </div>

            {/* Markdown + LaTeX 수식 렌더링 컨테이너 */}
            <div
              ref={viewerRef}
              onClick={handleViewerClick}
              className="flex-1 overflow-y-auto p-6 md:p-8 bg-[#090d16]/80 selection:bg-blue-500/30"
            >
              {viewerText.trim() ? (
                <div className="max-w-4xl mx-auto prose prose-invert prose-orange text-gray-200 text-sm leading-relaxed space-y-4">
                  <MdRenderedView chunks={chunks} mountedCount={mountedCount} totalLines={totalLines} />
                </div>
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-center p-8 text-gray-500">
                  <div className="w-14 h-14 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center mb-3">
                    <FileText className="w-7 h-7 text-gray-500" />
                  </div>
                  <p className="text-sm font-semibold text-gray-400 mb-1">표시할 Markdown 내용이 없습니다</p>
                  <p className="text-xs text-gray-500 max-w-sm mb-4">
                    상단의 <strong>'파일 선택'</strong>으로 로컬 문서를 열거나, <strong>URL</strong>을 입력하여 로드하거나, 아래 버튼을 눌러 샘플 수식을 확인해보세요.
                  </p>
                  <button
                    type="button"
                    onClick={handleLoadSample}
                    className="px-4 py-2 rounded-xl bg-orange-500/20 border border-orange-500/40 text-orange-300 text-xs font-bold hover:bg-orange-500/30 transition-all flex items-center gap-1.5"
                  >
                    <Sparkles className="w-4 h-4" />
                    샘플 수식 Markdown 불러오기
                  </button>
                </div>
              )}
            </div>
          </section>
          </div>
        </div>
      </main>

      {/* KaTeX 수식 블록 전용 스타일 */}
      <style jsx global>{`
        .katex-display {
          margin: 1.2rem 0 !important;
          padding: 0.8rem 1rem !important;
          background: rgba(255, 255, 255, 0.02) !important;
          border-radius: 0.75rem !important;
          border: 1px solid rgba(255, 255, 255, 0.05) !important;
          overflow-x: auto !important;
          overflow-y: hidden !important;
        }
        .katex {
          font-size: 1.08em !important;
          color: #f8fafc !important;
        }
        .katex .mord.mathnormal {
          color: #fbbf24 !important;
        }
      `}</style>
    </div>
  );
}
