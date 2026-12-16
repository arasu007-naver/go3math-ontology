"use client";

import { Crosshair, Loader2, Plus, Trash2 } from "lucide-react";

// MD 파일의 라인 넘버로 범위를 지정하는 TOC (NotebookLM 에서 범위 명시용)
// md-viewer 에서는 대단원(chapter)과 소단원(section) 단위로 범위를 지정한다. 소단원 아래 항목(items)은 편집 UI 가 없지만 데이터에는 그대로 둔다
export interface TocItem {
  name: string;
  startLine: number;
  endLine: number;
}
export interface TocSection {
  sectionId: string;
  sectionTitle: string;
  startLine: number;
  endLine: number;
  items: TocItem[];
}
export interface TocChapter {
  chapterId: string;
  chapterTitle: string;
  startLine?: number;
  endLine?: number;
  sections: TocSection[];
}
export interface TocData {
  bookTitle: string;
  mdKey?: string;
  chapters: TocChapter[];
}

/** 뷰어의 라인 번호 클릭으로 라인 범위를 채울 대상 (si 가 있으면 소단원) */
export interface PickTarget {
  ci: number;
  si?: number;
}

const INPUT =
  "min-w-0 rounded-md border border-slate-200 px-2 py-1 text-xs text-slate-800 outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-200";
const LINE_INPUT = `${INPUT} w-14 text-center font-mono`;
const ICON_BTN = "p-1 rounded-md text-slate-400 hover:text-red-500 hover:bg-red-50 transition-colors shrink-0";
const ADD_BTN =
  "flex items-center gap-1 px-2 py-0.5 text-[10px] font-bold rounded-md border border-dashed border-slate-300 text-slate-500 hover:border-orange-500 hover:text-orange-600 transition-colors";

interface Props {
  toc: TocData;
  onChange: (toc: TocData) => void;
  /** 저장 대상 MD 가 로드되어 있을 때만 저장/지정 가능 */
  enabled: boolean;
  saving: boolean;
  onSave: () => void;
  pickTarget: PickTarget | null;
  onPickTarget: (target: PickTarget | null) => void;
  /** 대단원 번호 라벨 클릭 시 그 단원 제목을 MD 뷰어에서 검색 */
  onSearchTitle: (title: string) => void;
  /** 대단원 라인 범위 앞 L 버튼 클릭 시 그 라인을 MD 뷰어 가운데로 스크롤 */
  onJumpToLine: (line: number) => void;
  /** 저장 가능 여부 (기본값 enabled). 로컬 MD 는 false */
  canSave?: boolean;
  /** 로컬 파일에서 불러온 경우 그 파일명 */
  localFileName?: string;
}

export default function TocBuilder({ toc, onChange, enabled, saving, onSave, pickTarget, onPickTarget, onSearchTitle, onJumpToLine, canSave = enabled, localFileName }: Props) {
  const setChapters = (fn: (chs: TocChapter[]) => TocChapter[]) => {
    onPickTarget(null);
    onChange({ ...toc, chapters: fn(toc.chapters) });
  };

  const patchChapter = (ci: number, patch: Partial<TocChapter>) =>
    onChange({ ...toc, chapters: toc.chapters.map((c, i) => (i === ci ? { ...c, ...patch } : c)) });

  const patchSection = (ci: number, si: number, patch: Partial<TocSection>) =>
    patchChapter(ci, { sections: toc.chapters[ci].sections.map((s, i) => (i === si ? { ...s, ...patch } : s)) });

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(toc, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `${(toc.bookTitle || "toc").replace(/\.(pdf|md)$/i, "")}.toc.json`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  return (
    <div className="flex flex-col h-full bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
      <div className="px-4 py-3 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between gap-2">
        <div className="min-w-0">
          <h2 className="text-sm font-bold text-slate-800">TOC 작성기 <span className="text-[10px] font-semibold text-slate-400">(대단원·소단원)</span></h2>
          <p className="text-[10px] font-mono text-slate-400 truncate" title={toc.mdKey}>{localFileName ? `로컬 파일: ${localFileName}` : toc.mdKey || "MD 를 로드하면 그 MD 의 라인 TOC 를 편집합니다"}</p>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={handleExport}
            disabled={!enabled}
            className="px-2.5 py-1 text-[10px] font-bold rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 transition-all shadow-sm disabled:opacity-40"
          >
            Export
          </button>
          <button
            type="button"
            onClick={onSave}
            disabled={!canSave || saving}
            className="px-2.5 py-1 text-[10px] font-bold rounded-lg bg-orange-500 text-white hover:bg-orange-600 disabled:opacity-40 transition-all shadow-sm flex items-center gap-1"
          >
            {saving && <Loader2 size={10} className="animate-spin" />}
            저장
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-2">
        <input
          value={toc.bookTitle}
          onChange={(e) => onChange({ ...toc, bookTitle: e.target.value })}
          placeholder="도서명 (bookTitle)"
          className={`${INPUT} w-full font-semibold`}
        />

        {toc.chapters.map((ch, ci) => {
          const active = pickTarget?.ci === ci && pickTarget.si == null;
          return (
            <div
              key={ci}
              className={`rounded-xl border p-2 space-y-1.5 ${active ? "border-orange-400 bg-orange-50/40" : "border-slate-200"}`}
            >
              <div className="flex items-center gap-1.5">
                {/* 대단원 번호 라벨: 클릭하면 단원 제목을 MD 뷰어에서 찾아 스크롤 (다시 클릭하면 다음 위치) */}
                <button
                  type="button"
                  disabled={!enabled || !ch.chapterTitle.trim()}
                  onClick={() => onSearchTitle(ch.chapterTitle)}
                  className="w-12 shrink-0 py-1 rounded-md border border-slate-200 bg-slate-50 text-xs font-bold text-slate-700 hover:border-orange-500 hover:text-orange-600 hover:bg-orange-50 transition-colors disabled:opacity-40 disabled:hover:border-slate-200 disabled:hover:text-slate-700 disabled:hover:bg-slate-50"
                  title="단원 제목을 MD 에서 찾기"
                >
                  {ch.chapterId || ci + 1}
                </button>
                <input
                  value={ch.chapterTitle}
                  onChange={(e) => patchChapter(ci, { chapterTitle: e.target.value })}
                  placeholder="대단원명"
                  className={`${INPUT} flex-1 font-bold`}
                />
                <button
                  type="button"
                  onClick={() => setChapters((chs) => chs.filter((_, i) => i !== ci))}
                  className={ICON_BTN}
                  title="대단원 삭제"
                >
                  <Trash2 size={13} />
                </button>
              </div>
              <div className="flex items-center gap-1 pl-14">
                <button
                  type="button"
                  disabled={!enabled || !(ch.startLine && ch.startLine > 0)}
                  onClick={() => ch.startLine && onJumpToLine(ch.startLine)}
                  className="text-[10px] font-mono text-slate-400 px-1 rounded hover:text-orange-600 hover:bg-orange-50 transition-colors disabled:opacity-40 disabled:hover:text-slate-400 disabled:hover:bg-transparent"
                  title="시작 라인으로 이동 (MD·PDF)"
                >
                  L
                </button>
                <input
                  type="number"
                  value={ch.startLine || ""}
                  onChange={(e) => patchChapter(ci, { startLine: Number(e.target.value) || 0 })}
                  placeholder="시작"
                  className={LINE_INPUT}
                  title="시작 라인"
                />
                <span className="text-slate-300 text-[10px]">~</span>
                <input
                  type="number"
                  value={ch.endLine || ""}
                  onChange={(e) => patchChapter(ci, { endLine: Number(e.target.value) || 0 })}
                  placeholder="끝"
                  className={LINE_INPUT}
                  title="끝 라인"
                />
                <button
                  type="button"
                  disabled={!enabled}
                  onClick={() => onPickTarget(active ? null : { ci })}
                  className={`p-1 rounded-md shrink-0 transition-colors disabled:opacity-30 ${
                    active ? "bg-orange-500 text-white" : "text-slate-400 hover:text-orange-600 hover:bg-orange-50"
                  }`}
                  title={active ? "지정 취소" : "MD 뷰어 왼쪽의 시작·끝 라인 번호를 클릭해 라인 지정"}
                >
                  <Crosshair size={12} />
                </button>
              </div>
              {ch.sections.map((sec, si) => {
                const secActive = pickTarget?.ci === ci && pickTarget.si === si;
                return (
                  <div
                    key={si}
                    className={`ml-6 flex items-center gap-1 rounded-lg border p-1 ${secActive ? "border-orange-400 bg-orange-50/40" : "border-slate-100"}`}
                  >
                    <button
                      type="button"
                      disabled={!enabled || !sec.sectionTitle.trim()}
                      onClick={() => onSearchTitle(sec.sectionTitle)}
                      className="w-10 shrink-0 py-0.5 rounded-md border border-slate-200 bg-slate-50 text-[10px] font-bold text-slate-600 hover:border-orange-500 hover:text-orange-600 hover:bg-orange-50 transition-colors disabled:opacity-40 disabled:hover:border-slate-200 disabled:hover:text-slate-600 disabled:hover:bg-slate-50 truncate"
                      title="소단원 제목을 MD 에서 찾기"
                    >
                      {sec.sectionId || `${ci + 1}-${si + 1}`}
                    </button>
                    <input
                      value={sec.sectionTitle}
                      onChange={(e) => patchSection(ci, si, { sectionTitle: e.target.value })}
                      placeholder="소단원명"
                      className={`${INPUT} flex-1`}
                    />
                    <input
                      type="number"
                      value={sec.startLine || ""}
                      onChange={(e) => patchSection(ci, si, { startLine: Number(e.target.value) || 0 })}
                      placeholder="시작"
                      className={LINE_INPUT}
                      title="시작 라인"
                    />
                    <span className="text-slate-300 text-[10px]">~</span>
                    <input
                      type="number"
                      value={sec.endLine || ""}
                      onChange={(e) => patchSection(ci, si, { endLine: Number(e.target.value) || 0 })}
                      placeholder="끝"
                      className={LINE_INPUT}
                      title="끝 라인"
                    />
                    <button
                      type="button"
                      disabled={!enabled}
                      onClick={() => onPickTarget(secActive ? null : { ci, si })}
                      className={`p-1 rounded-md shrink-0 transition-colors disabled:opacity-30 ${
                        secActive ? "bg-orange-500 text-white" : "text-slate-400 hover:text-orange-600 hover:bg-orange-50"
                      }`}
                      title={secActive ? "지정 취소" : "MD 뷰어 왼쪽의 시작·끝 라인 번호를 클릭해 라인 지정"}
                    >
                      <Crosshair size={12} />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onPickTarget(null);
                        patchChapter(ci, { sections: ch.sections.filter((_, i) => i !== si) });
                      }}
                      className={ICON_BTN}
                      title="소단원 삭제"
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                );
              })}
              <button
                type="button"
                onClick={() => {
                  onPickTarget(null);
                  patchChapter(ci, {
                    sections: [
                      ...ch.sections,
                      { sectionId: `${ch.chapterId || ci + 1}-${ch.sections.length + 1}`, sectionTitle: "", startLine: 0, endLine: 0, items: [] },
                    ],
                  });
                }}
                className={`${ADD_BTN} ml-6`}
              >
                <Plus size={12} /> 소단원 추가
              </button>
            </div>
          );
        })}

        <button
          type="button"
          onClick={() =>
            setChapters((chs) => [...chs, { chapterId: String(chs.length + 1), chapterTitle: "", startLine: 0, endLine: 0, sections: [] }])
          }
          className={`${ADD_BTN} w-full justify-center py-1.5`}
        >
          <Plus size={12} /> 대단원 추가
        </button>
      </div>
    </div>
  );
}
