"use client";

import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { Check, ExternalLink, Images, Layers, Pencil, Wrench, X } from "lucide-react";
import MathView from "@/components/MathView";
import { api } from "@/lib/api";
import { layoutStoryboard } from "@/lib/c2w/layout";
import { buildDraft, buildManuscript } from "@/lib/c2w/manuscript";
import { MAX_EPISODES } from "@/lib/c2w/validate";
import { insertEpisode, insertPanels, newPanelId, parsePanelsInput } from "@/lib/c2w/storyboardEdit";
import type { ConceptBundle, Issue, Outline, Panel, Storyboard, Verification } from "@/lib/c2w/types";
import { C2W_STATUS_LABEL } from "./CartoonFab";
import MDFileGenModal from "@/components/md-viewer/MDFileGenModal";
import { conceptsToMd } from "@/lib/c2w/htmlToMd";
import EditEplModal from "./EditEplModal";
import WebtoonScriptListModal, { type ManuscriptItem } from "./WebtoonScriptListModal";

// 개념 웹툰 검토(concept2webtoon.md §19). 왼쪽: 목록. 가운데: 개념 묶음. 오른쪽: 개요 → 스크립트 → 검증 → 세로 스크롤 미리보기 + 사람 게이트.
// 스크립트 승인 전에는 이미지 생성을 하지 않는다(render 는 CLI 에서 script_approved 만).

type Item = { conceptId: number; legacyId: number | null; title: string; unitName: string | null; status: string; reasons: string[]; version: number; costUsd: number; updatedAt: string; running: boolean };
type Detail = {
  view: { conceptId: number; title: string | null; status: string; reasons: string[]; running: boolean; mode: string | null; costUsd: number; error: string | null; version: number; scriptId: number | null };
  bundle: ConceptBundle | null;
  script: { id: number; version: number; outline: Outline | null; storyboard: Storyboard; verification: Verification | null; manualEdit: boolean; writerModel: string | null; verifierModel: string | null; approvedBy: string | null; manuscript?: string | null } | null;
  versions: { id: number; version: number; manualEdit: boolean; approvedBy: string | null }[];
  reviews: { id: number; gate: string; decision: string; reason: string | null; actor: string; created_at: string }[];
  assets: { id: number; script_id: number | null; kind: string; panel_id: string | null; stale: boolean }[];
  legacySync?: { updated: boolean; error?: string };
  statementView?: { statementHtml: string; images: string[] } | null;
};
type StepPlan = { step: "render" | "compose"; allowed: boolean; reason: string | null; mode: string; panels: number; toRender: number; boards?: number; estimateUsd: number; budgetUsd: number; imageProvider: string | null; bibleVersion: number | null };

const STATUSES = Object.keys(C2W_STATUS_LABEL).filter((s) => s !== "none");
const REASONS = ["no_index_bundle", "no_problem", "truncated", "formula_unconverted", "verify_error", "human_review", "model_failed", "text_in_image", "image_failed", "bubble_overflow", "bubble_overlap", "budget"];
const plain = (s: string | null | undefined) => (s ?? "").replace(/<[^>]*>/g, "").trim();
const validLegacy = (id: number | null): id is number => typeof id === "number" && Number.isInteger(id) && id > 0;
const errOf = async (res: Response) => ((await res.json().catch(() => null)) as { error?: string } | null)?.error ?? `HTTP ${res.status}`;

export default function Concept2WebtoonClient({ initialConcept }: { initialConcept: number | null }) {
  const [items, setItems] = useState<Item[]>([]);
  const [filters, setFilters] = useState({ status: "", reason: "" });
  const [selected, setSelected] = useState<number | null>(initialConcept);
  const [mode, setMode] = useState<"single" | "bundle">("single");
  const [bundle, setBundle] = useState<number[]>([]);
  const [fixState, setFixState] = useState<Record<number, { busy?: boolean; ok?: boolean; msg?: string; err?: boolean }>>({});
  const requestFix = async (conceptId: number, legacyId: number | null) => {
    if (!legacyId || !Number.isInteger(legacyId) || legacyId <= 0) return;
    setFixState((m) => ({ ...m, [conceptId]: { ...m[conceptId], busy: true } }));
    let next: { ok?: boolean; msg: string; err?: boolean };
    try {
      const res = await api("/api/l2o/fix-request", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ legacyId }) });
      if (res.ok) next = { ok: true, msg: "수정 요청을 보냈습니다" };
      else {
        const e = ((await res.json().catch(() => null)) as { error?: string } | null)?.error;
        next = { err: true, msg: e || `수정 요청 실패 (HTTP ${res.status})` };
      }
    } catch {
      next = { err: true, msg: "수정 요청 실패 (네트워크 오류)" };
    }
    setFixState((m) => ({ ...m, [conceptId]: next }));
  };
  const [listMsg, setListMsg] = useState<string | null>(null);
  const [template, setTemplate] = useState<"basic" | "draft" | "steps" | "list">("basic");
  const [manuscript, setManuscript] = useState("");
  const [lastFilled, setLastFilled] = useState("");
  const [writing, setWriting] = useState(false);
  const [writeMsg, setWriteMsg] = useState<{ text: string; error: boolean } | null>(null);
  const [refresh, setRefresh] = useState(0);
  const [viewScriptId, setViewScriptId] = useState<number | null>(null);
  const [listOpen, setListOpen] = useState(false);
  const [nbBusy, setNbBusy] = useState(false);
  const [nbModal, setNbModal] = useState<{ markdown: string; fileName: string; label?: string } | null>(null);

  const loadList = useCallback(async () => {
    const q = new URLSearchParams(Object.entries(filters).filter(([, v]) => v));
    const res = await api(`/api/c2w/jobs?${q}`);
    if (!res.ok) return setListMsg(await errOf(res));
    setItems(((await res.json()) as { items: Item[] }).items);
  }, [filters]);

  useEffect(() => {
    void loadList(); // eslint-disable-line react-hooks/set-state-in-effect -- 목록은 필터가 바뀔 때마다 서버에서 읽는다
  }, [loadList]);

  const toggleMode = () => {
    setViewScriptId(null);
    if (mode === "single") {
      setBundle(selected ? [selected] : []);
      setMode("bundle");
    } else {
      setSelected(bundle.length ? bundle[bundle.length - 1] : null);
      setBundle([]);
      setMode("single");
    }
  };
  const isOn = (id: number) => (mode === "bundle" ? bundle.includes(id) : selected === id);
  const onToggle = (id: number) => {
    setViewScriptId(null);
    if (mode === "bundle") setBundle((b) => (b.includes(id) ? b.filter((x) => x !== id) : [...b, id]));
    else setSelected((s) => (s === id ? null : id));
  };
  const onPick = (id: number) => {
    setViewScriptId(null);
    if (mode === "bundle") setBundle((b) => (b.includes(id) ? b : [...b, id]));
    else setSelected(id);
  };
  const titleOf = (id: number) => plain(items.find((i) => i.conceptId === id)?.title) || `#${id}`;

  // 템플릿 대상 목록 = 가운데에 보이는 개념들
  const list = mode === "bundle" ? bundle : selected ? [selected] : [];
  const openNotebook = async () => {
    if (list.length === 0 || nbBusy) return;
    setNbBusy(true);
    try {
      const parts = await Promise.all(
        list.map(async (id) => {
          try {
            const res = await api(`/api/c2w/jobs/${id}/detail`);
            if (!res.ok) throw new Error();
            const d = (await res.json()) as Detail;
            return { title: plain(d.bundle?.title ?? d.view.title) || titleOf(id), html: d.statementView?.statementHtml ?? "" };
          } catch {
            return { title: titleOf(id), html: "" };
          }
        }),
      );
      setNbModal({
        markdown: conceptsToMd(parts.filter((p) => p.html.trim() !== "")),
        fileName: `${parts[0].title}.md`,
        label: mode === "bundle" ? `묶음 ${list.length}개` : undefined,
      });
    } finally {
      setNbBusy(false);
    }
  };
  const dirty = manuscript.trim() !== "" && manuscript !== lastFilled;
  const applyTemplate = async (kind: "basic" | "steps" | "list") => {
    if (kind !== "basic" && list.length === 0) return setWriteMsg({ text: "개념을 먼저 고르세요.", error: false });
    if (dirty && !window.confirm("원고 스크립트를 템플릿으로 바꿀까요? 지금 내용은 사라집니다.")) return;
    let text = "";
    if (kind !== "basic") {
      const concepts = await Promise.all(
        list.map(async (id) => {
          try {
            const res = await api(`/api/c2w/jobs/${id}/detail`);
            if (!res.ok) throw new Error();
            const d = (await res.json()) as Detail;
            return { title: plain(d.bundle?.title ?? d.view.title) || titleOf(id), statement: d.bundle?.statement ?? "", statementHtml: d.statementView?.statementHtml };
          } catch {
            return { title: titleOf(id), statement: "" };
          }
        }),
      );
      text = buildManuscript(kind, concepts);
    }
    setWriteMsg(null);
    setManuscript(text);
    setLastFilled(text);
    setTemplate(kind);
  };
  const applyDraft = async () => {
    if (!selected) return setWriteMsg({ text: "개념을 먼저 고르세요.", error: false });
    if (dirty && !window.confirm("원고 스크립트를 템플릿으로 바꿀까요? 지금 내용은 사라집니다.")) return;
    let c: { title: string; statement: string; statementHtml?: string };
    try {
      const res = await api(`/api/c2w/jobs/${selected}/detail`);
      if (!res.ok) throw new Error();
      const d = (await res.json()) as Detail;
      c = { title: plain(d.bundle?.title ?? d.view.title) || titleOf(selected), statement: d.bundle?.statement ?? "", statementHtml: d.statementView?.statementHtml };
    } catch {
      c = { title: titleOf(selected), statement: "" };
    }
    const text = buildDraft(c);
    setWriteMsg(null);
    setManuscript(text);
    setLastFilled(text);
    setTemplate("draft");
  };
  const write = async () => {
    if (!list.length || !manuscript.trim() || writing) return;
    setViewScriptId(null);
    setWriting(true);
    try {
      const res = await api("/api/c2w/jobs", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ conceptId: list[0], manuscript }) });
      const body = (await res.json().catch(() => null)) as { error?: string; message?: string } | null;
      if (res.ok) setWriteMsg({ text: body?.message ?? "", error: false });
      else setWriteMsg({ text: body?.error ?? `원고 작성 요청 실패 (HTTP ${res.status})`, error: true });
      await loadList();
      setRefresh((n) => n + 1);
    } catch {
      setWriteMsg({ text: "원고 작성 요청 실패 (네트워크 오류)", error: true });
    } finally {
      setWriting(false);
    }
  };
  const pickPast = (item: ManuscriptItem) => {
    if (dirty && !window.confirm("원고 스크립트를 이전 작업으로 바꿀까요? 지금 내용은 사라집니다.")) return;
    setListOpen(false);
    if (mode === "bundle") {
      setMode("single");
      setBundle([]);
    }
    setSelected(item.conceptId);
    setViewScriptId(item.scriptId);
    setManuscript(item.manuscript);
    setLastFilled(item.manuscript);
    setTemplate("basic");
    setWriteMsg(null);
  };
  const tplBtn = (k: "basic" | "steps" | "list", label: string) => (
    <button type="button" onClick={() => void applyTemplate(k)} aria-pressed={template === k} data-testid={`c2w-template-${k}`} className={`rounded px-2 py-0.5 text-[11px] font-semibold ${template === k ? "bg-orange-500 text-white" : "bg-gray-700 text-gray-200"}`}>
      {label}
    </button>
  );

  return (
    <div className="grid grid-cols-[1fr_2fr_2fr] h-[calc(100vh-56px)] text-gray-200">
      <aside className="min-w-0 min-h-0 overflow-y-auto border-r border-white/10 flex flex-col">
        <a href="/concept2webtoon/bible" className="block px-3 py-2 text-xs text-sky-300 border-b border-white/10" data-testid="c2w-bible-link">캐릭터 바이블 →</a>
        <div className="p-2 flex gap-1 border-b border-white/10">
          <select aria-label="상태" value={filters.status} onChange={(e) => setFilters({ ...filters, status: e.target.value })} className="flex-1 bg-gray-800 text-xs rounded px-1 py-1">
            <option value="">상태 전체</option>
            {STATUSES.map((s) => (
              <option key={s} value={s}>{C2W_STATUS_LABEL[s]}</option>
            ))}
          </select>
          <select aria-label="사유" value={filters.reason} onChange={(e) => setFilters({ ...filters, reason: e.target.value })} className="flex-1 bg-gray-800 text-xs rounded px-1 py-1">
            <option value="">사유 전체</option>
            {REASONS.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>
        <div className="px-2 py-1 flex items-center justify-between border-b border-white/10" data-testid="c2w-mode-row">
          <span className="text-[10px] text-gray-400" data-testid={mode === "bundle" ? "c2w-bundle-count" : undefined}>{mode === "bundle" ? `묶음 ${bundle.length}개` : ""}</span>
          <button type="button" onClick={toggleMode} aria-pressed={mode === "bundle"} data-testid="c2w-mode-toggle" className={`rounded px-2 py-0.5 text-[11px] font-semibold ${mode === "bundle" ? "bg-orange-500 text-white" : "bg-gray-700 text-gray-200"}`}>
            {mode === "bundle" ? "묶음 모드" : "개별 모드"}
          </button>
        </div>
        <ul className="overflow-y-auto flex-1" data-testid="c2w-list">
          {items.length === 0 && <li className="p-3 text-xs text-gray-500">아직 작업이 없습니다. Legacy→KG 목록의 카툰 버튼으로 시작하세요.</li>}
          {items.map((it) => (
            <li key={it.conceptId}>
              <div
                role="button"
                tabIndex={0}
                onClick={() => onPick(it.conceptId)}
                onKeyDown={(e) => {
                  if (e.target === e.currentTarget && (e.key === "Enter" || e.key === " ")) {
                    e.preventDefault();
                    onPick(it.conceptId);
                  }
                }}
                className={`w-full text-left px-3 py-2 border-b border-white/5 hover:bg-white/5 cursor-pointer ${isOn(it.conceptId) ? "bg-orange-500/10" : ""}`}
              >
                <div className="text-[10px] text-gray-500 font-mono">#{it.conceptId}{it.legacyId ? ` · legacy ${it.legacyId}` : ""} · v{it.version}</div>
                <div className="flex items-center gap-1">
                  <div className="text-xs font-semibold truncate flex-1 min-w-0">{plain(it.title)}</div>
                  <button
                    type="button"
                    aria-label="수정 요청"
                    title={validLegacy(it.legacyId) ? "개념 수정 요청" : "legacy 원본이 없어 수정 요청을 보낼 수 없습니다"}
                    data-testid="c2w-fix-request"
                    data-concept-id={it.conceptId}
                    disabled={!validLegacy(it.legacyId) || !!fixState[it.conceptId]?.busy}
                    onClick={(e) => {
                      e.stopPropagation();
                      void requestFix(it.conceptId, it.legacyId);
                    }}
                    className="w-5 h-5 rounded-full shrink-0 flex items-center justify-center bg-orange-500 text-white hover:bg-orange-400 disabled:opacity-50"
                  >
                    <Wrench size={12} strokeWidth={3} fill={fixState[it.conceptId]?.ok ? "currentColor" : "none"} />
                  </button>
                  <button
                    type="button"
                    aria-label="묶음에 넣기"
                    aria-pressed={isOn(it.conceptId)}
                    data-testid="c2w-item-toggle"
                    data-concept-id={it.conceptId}
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggle(it.conceptId);
                    }}
                    className={`w-4 h-4 rounded-sm border shrink-0 flex items-center justify-center ${isOn(it.conceptId) ? "bg-orange-500 border-orange-500 text-white" : "border-gray-500"}`}
                  >
                    {isOn(it.conceptId) && <Check size={12} strokeWidth={3} />}
                  </button>
                </div>
                {fixState[it.conceptId]?.msg && (
                  <div className={`text-[10px] ${fixState[it.conceptId]?.err ? "text-red-400" : "text-emerald-300"}`} data-testid="c2w-fix-request-msg">{fixState[it.conceptId]?.msg}</div>
                )}
                <div className="text-[10px] text-gray-400 truncate">{it.unitName ?? "단원 없음"}</div>
                <div className="flex gap-1 mt-0.5 flex-wrap items-center">
                  <StatusChip status={it.status} />
                  {it.running && <span className="text-[10px] text-sky-300">진행 중</span>}
                  <span className="text-[10px] text-gray-500">${it.costUsd.toFixed(3)}</span>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </aside>
      <section className="min-w-0 min-h-0 flex flex-col border-r border-white/10" data-testid="c2w-concept-col">
        <div className="px-2 py-1 flex items-center justify-end gap-1 border-b border-white/10" data-testid="c2w-template-row">
          <span data-testid="c2w-template-label" className="text-[11px] text-gray-400 mr-1">템플릿:</span>
          {tplBtn("basic", "기본")}
          {mode !== "bundle" && (
            <button type="button" onClick={() => void applyDraft()} aria-pressed={template === "draft"} data-testid="c2w-template-draft" className="rounded px-2 py-0.5 text-[11px] font-semibold bg-blue-600 text-white hover:bg-blue-500">
              원고 작성
            </button>
          )}
          {/* 순서·열거는 여러 개념을 묶는 템플릿: 묶음 모드에서만 */}
          {mode === "bundle" && tplBtn("steps", "순서")}
          {mode === "bundle" && tplBtn("list", "열거")}
        </div>
        <div className="flex-1 min-h-0 overflow-y-auto">
        {listMsg && <p className="px-4 py-2 text-xs text-amber-300 border-b border-white/10">{listMsg}</p>}
        {mode === "single" && !selected && <p className="p-6 text-sm text-gray-500">왼쪽에서 개념을 고르세요.</p>}
        {mode === "single" && selected && <ConceptPane key={`${selected}:${refresh}:${viewScriptId ?? "cur"}`} conceptId={selected} scriptId={viewScriptId} onListChanged={loadList} msgTestId="c2w-msg" />}
        {mode === "bundle" && bundle.length === 0 && <p className="p-6 text-sm text-gray-500" data-testid="c2w-bundle-empty">묶을 개념의 토글을 켜세요.</p>}
        {mode === "bundle" && bundle.map((id, i) => (
          <section key={id} className="border-b-4 border-white/10" data-testid="c2w-bundle-item" data-concept-id={id}>
            <h2 className="px-4 py-1 text-xs font-bold bg-white/5">{i + 1}. {titleOf(id)} <span className="text-gray-500 font-mono text-[10px]">#{id}</span></h2>
            <ConceptPane key={i === 0 ? `${id}:${refresh}` : id} conceptId={id} onListChanged={loadList} />
          </section>
        ))}
        </div>
      </section>
      <section className="min-w-0 min-h-0 flex flex-col" data-testid="c2w-manuscript-col">
        <div className="px-2 py-1 flex items-center justify-between gap-2 border-b border-white/10" data-testid="c2w-manuscript-row">
          <div className="min-w-0 text-[10px] text-gray-400 truncate">
            원고 스크립트 <span data-testid="c2w-write-target">{list.length ? `대상 #${list[0]} ${titleOf(list[0])}` : ""}</span>
          </div>
          <div className="flex gap-1">
            <button type="button" onClick={() => void openNotebook()} disabled={list.length === 0 || nbBusy} data-testid="c2w-notebooklm" className="rounded px-2 py-0.5 text-[11px] font-semibold bg-gray-700 text-gray-200 disabled:opacity-40">
              NotebookLM
            </button>
            <button type="button" onClick={() => setListOpen(true)} data-testid="c2w-manuscript-list" className="rounded px-2 py-0.5 text-[11px] font-semibold bg-gray-700 text-gray-200">
              목록
            </button>
            <button type="button" onClick={() => void write()} disabled={!manuscript.trim() || list.length === 0 || writing} data-testid="c2w-write" className="rounded px-2 py-0.5 text-[11px] font-semibold bg-orange-500 text-white disabled:opacity-40">
              작성
            </button>
          </div>
        </div>
        {writeMsg && <p className={`px-3 py-1 text-xs ${writeMsg.error ? "text-red-400" : "text-amber-300"}`} data-testid="c2w-write-msg">{writeMsg.text}</p>}
        <textarea value={manuscript} onChange={(e) => setManuscript(e.target.value)} placeholder="원고 스크립트를 쓰거나 템플릿을 고르세요." data-testid="c2w-manuscript" className="flex-1 min-h-0 resize-none bg-transparent p-3 text-xs font-mono outline-none" />
      </section>
      {nbModal && (
        <MDFileGenModal
          isOpen
          markdown={nbModal.markdown}
          defaultFileName={nbModal.fileName}
          rangeLabel={nbModal.label}
          onClose={() => setNbModal(null)}
          onDone={({ fileName, copied }) =>
            setWriteMsg({
              text: copied ? `${fileName} 을 내려받고 콘티 프롬프트를 클립보드에 복사했습니다.` : `${fileName} 을 내려받았습니다. 프롬프트 복사는 실패했습니다.`,
              error: false,
            })
          }
        />
      )}
      {listOpen && <WebtoonScriptListModal onClose={() => setListOpen(false)} onPick={pickPast} />}
    </div>
  );
}

function ConceptPane({ conceptId, scriptId, onListChanged, msgTestId }: { conceptId: number; scriptId?: number | null; onListChanged: () => Promise<void>; msgTestId?: string }) {
  const [detail, setDetail] = useState<Detail | null>(null);
  const [msg, setMsg] = useState<string | null>(null);

  const loadDetail = useCallback(async () => {
    const res = await api(`/api/c2w/jobs/${conceptId}/detail${scriptId ? `?scriptId=${scriptId}` : ""}`);
    if (!res.ok) {
      setDetail(null);
      return setMsg(await errOf(res));
    }
    setMsg(null);
    const d = (await res.json()) as Detail;
    setDetail(d);
    if (d.legacySync?.updated) void onListChanged();
  }, [conceptId, scriptId, onListChanged]);

  useEffect(() => {
    void loadDetail(); // eslint-disable-line react-hooks/set-state-in-effect -- 개념이 정해지면 상세를 읽는다
  }, [loadDetail]);
  // 실행 중이면 폴링
  useEffect(() => {
    if (!detail?.view.running) return;
    const t = setTimeout(() => void loadDetail(), 1500);
    return () => clearTimeout(t);
  }, [detail, loadDetail]);

  const act = async (body: Record<string, unknown>): Promise<string | null> => {
    const res = await api("/api/c2w/review", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ conceptId, ...body }) });
    if (!res.ok) {
      const e = await errOf(res);
      setMsg(e);
      return e;
    }
    const d = (await res.json()) as { status: string; issues: Issue[]; publishError?: string };
    setMsg(`저장했습니다: ${C2W_STATUS_LABEL[d.status] ?? d.status}${d.issues.length ? ` (코드 검사 ${d.issues.length}건)` : ""}${d.publishError ? ` — 게시는 하지 못했습니다: ${d.publishError}` : ""}`);
    await Promise.all([loadDetail(), onListChanged()]);
    return null;
  };

  return (
    <>
      {msg && <p className="px-4 py-2 text-xs text-amber-300 border-b border-white/10" data-testid={msgTestId}>{msg}</p>}
      {detail && <DetailView d={detail} onAct={act} onRefresh={async () => { await Promise.all([loadDetail(), onListChanged()]); }} />}
    </>
  );
}

function StatusChip({ status }: { status: string }) {
  const tone = ["script_review", "qa_review", "verify_failed"].includes(status) ? "border-amber-400/50 text-amber-300" : status === "published" || status === "approved" || status === "script_approved" ? "border-emerald-500/40 text-emerald-300" : status === "error" || status === "rejected" ? "border-red-500/40 text-red-300" : "border-white/10 text-gray-300";
  return <span className={`px-1.5 py-px rounded border text-[10px] font-semibold ${tone}`} data-testid="c2w-status-chip">{C2W_STATUS_LABEL[status] ?? status}</span>;
}

function DetailView({ d, onAct, onRefresh }: { d: Detail; onAct: (b: Record<string, unknown>) => Promise<string | null>; onRefresh: () => Promise<void> }) {
  const srcHtml = d.statementView?.statementHtml ?? "";
  const htmlMode = /<(img|table)\b/i.test(srcHtml);
  // 묶음이 아직 없으면 개념 원본을 그대로 보인다(태그가 있으면 HTML, 없으면 줄바꿈 유지 텍스트)
  const srcIsHtml = /<[a-z][^>]*>/i.test(srcHtml);
  const [reason, setReason] = useState("");
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState("");
  // 에피소드 추가(panelIndex 없음) 또는 패널 추가(episode index 의 panelIndex 패널 앞)
  const [addAt, setAddAt] = useState<{ index: number; panelIndex?: number; label: string } | null>(null);
  const v = d.view;
  const sb = d.script?.storyboard ?? null;
  const issuesBy = useMemo(() => {
    const m = new Map<string, Issue[]>();
    for (const i of d.script?.verification?.issues ?? []) m.set(i.panelId ?? "_", [...(m.get(i.panelId ?? "_") ?? []), i]);
    return m;
  }, [d.script]);
  const scriptGate = v.status === "script_review" || v.status === "verify_failed";
  const publishGate = v.status === "qa_review";
  const past = !!d.script && v.scriptId !== null && d.script.id !== v.scriptId; // 이전 버전 보기

  const editBlock = !sb ? "" : v.running ? "실행 중에는 추가할 수 없습니다." : !scriptGate ? "스크립트 검토 단계에서만 추가할 수 있습니다." : "";
  const addBlock = editBlock || (sb && sb.episodes.length >= MAX_EPISODES ? `에피소드는 최대 ${MAX_EPISODES}개입니다.` : "");
  // 모달 초기값: 패널 추가는 그 패널, 에피소드 추가는 그 위치 에피소드 첫 패널을 새 id 로 복사
  const addInitial = (at: { index: number; panelIndex?: number }) => {
    const ep = sb!.episodes[Math.min(at.index, sb!.episodes.length - 1)];
    const base = at.panelIndex === undefined ? ep?.panels[0] : ep?.panels[at.panelIndex];
    return JSON.stringify({ panels: [{ ...(base ?? {}), id: newPanelId(sb!) }] }, null, 2);
  };
  const addConfirm = async (text: string): Promise<string | null> => {
    if (!addAt || !sb) return null;
    const r = parsePanelsInput(text);
    if (typeof r === "string") return r;
    const next = addAt.panelIndex === undefined ? insertEpisode(sb, addAt.index, r.panels) : insertPanels(sb, addAt.index, addAt.panelIndex, r.panels);
    const err = await onAct({ gate: "script", decision: "edit", storyboard: next, reason: addAt.label });
    if (!err) setAddAt(null);
    return err;
  };
  const addBtn = "rounded px-2 py-0.5 text-[10px] font-semibold bg-gray-700 text-gray-200 disabled:opacity-40";

  return (
    <div className="min-h-full">
      {addAt && <EditEplModal title={addAt.label} initial={addInitial(addAt)} onClose={() => setAddAt(null)} onConfirm={addConfirm} />}
      {d.legacySync?.updated && <p className="px-4 py-2 text-xs text-amber-300 border-b border-white/10" data-testid="c2w-legacy-synced">admin-web에서 수정된 개념 원본을 반영했습니다. 웹툰에 반영하려면 원고를 다시 작성하세요.</p>}
      <section className="border-b border-white/10 p-4 space-y-3 text-xs" data-testid="c2w-bundle">
        <h2 className="text-sm font-bold">{plain(v.title)} <span className="text-gray-500 font-mono text-[10px]">#{v.conceptId}</span></h2>
        <div className="flex gap-1 flex-wrap items-center">
          <StatusChip status={v.status} />
          {v.running && <span className="text-[10px] text-sky-300 animate-pulse">진행 중…</span>}
          {v.mode && <span className="text-[10px] text-gray-400">모드 {v.mode}</span>}
          <span className="text-[10px] text-gray-400">비용 ${v.costUsd.toFixed(4)}</span>
          {v.status === "published" && (
            <OpenWebtoonBtn conceptId={v.conceptId} small testId="c2w-view-link" />
          )}
          {v.reasons.map((r) => (
            <span key={r} className="text-[10px] px-1 rounded bg-white/5 text-gray-300">{r}</span>
          ))}
        </div>
        {v.error && <p className="text-red-400">{v.error}</p>}
        <Block title="본문">
          <div data-testid="c2w-statement" data-mode={htmlMode ? "html" : d.bundle ? "text" : "source"}>
            {htmlMode || !d.bundle ? (
              !srcHtml.trim() ? <p className="text-gray-500">본문이 비어 있습니다.</p> : <MathView text={srcHtml} html={srcIsHtml} className={`${srcIsHtml ? "whitespace-normal" : "whitespace-pre-line"} text-gray-300 leading-relaxed break-words [&_img]:max-w-full [&_img]:bg-white [&_img]:rounded [&_table]:border-collapse [&_td]:border [&_td]:border-white/20 [&_td]:px-1 [&_th]:border [&_th]:border-white/20 [&_th]:px-1`} />
            ) : (
              <>
                <MathView text={d.bundle.statement} className="whitespace-pre-line text-gray-300" />
                {!!d.statementView?.images.length && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {d.statementView.images.map((src) => (
                      <a key={src} href={src} target="_blank" rel="noreferrer">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={src} alt="" data-testid="c2w-statement-image" className="h-16 rounded border border-white/10 bg-white" />
                      </a>
                    ))}
                  </div>
                )}
              </>
            )}
          </div>
          {d.bundle && <p className="text-gray-500 mt-1">{d.bundle.unit.subject} &gt; {d.bundle.unit.unitName}</p>}
        </Block>
        {!d.bundle && <p className="text-gray-500">개념 묶음이 아직 없습니다.</p>}
        {d.bundle && (
          <>
            <Block title={`선수 개념 ${d.bundle.prerequisites.length}`}>
              {d.bundle.prerequisites.map((p) => (
                <p key={p.conceptId}>· {p.title}</p>
              ))}
            </Block>
            <Block title={`색인 묶음 ${d.bundle.indexBundles.length}`}>
              {d.bundle.indexBundles.length === 0 && <p className="text-gray-500">없음(no_index_bundle, D15)</p>}
              {d.bundle.indexBundles.map((b) => (
                <div key={b.indexId} className="mb-1">
                  <p className="font-semibold">{b.term} {b.isPrimary ? "(주)" : "(관련)"}</p>
                  {b.dictionary?.misconceptions.map((m) => <p key={m} className="text-gray-400">오해: {m}</p>)}
                </div>
              ))}
            </Block>
            <Block title="대표 문제">
              {d.bundle.representativeProblem ? (
                <MathView text={`#${d.bundle.representativeProblem.problemId} ${d.bundle.representativeProblem.problem}`} className="whitespace-pre-line text-gray-300" />
              ) : (
                <p className="text-gray-500">없음 → {d.bundle.exampleSource === "dictionary" ? "딕셔너리 예시" : "개념 본문으로 새 예제"}</p>
              )}
            </Block>
          </>
        )}
        <Block title="검토 이력">
          {d.reviews.length === 0 && <p className="text-gray-500">없음</p>}
          {d.reviews.map((r) => (
            <p key={r.id} className="text-gray-400">{new Date(r.created_at).toLocaleString("ko-KR")} · {r.gate}/{r.decision} · {r.actor}{r.reason ? ` — ${r.reason}` : ""}</p>
          ))}
        </Block>
      </section>

      <section className="p-4 space-y-4 text-xs">
        {past && d.script && (
          <p className="text-amber-300" data-testid="c2w-past-script">이전 스크립트 v{d.script.version}을 보고 있습니다(현재 v{v.version}). 승인·렌더는 현재 버전에서만 합니다.</p>
        )}
        {!past && v.status === "published" && (
          <div className="flex items-center gap-3 rounded border border-emerald-500/40 bg-emerald-500/5 p-3" data-testid="c2w-published">
            <p className="font-semibold text-emerald-200">게시된 웹툰입니다.</p>
            <OpenWebtoonBtn conceptId={v.conceptId} testId="c2w-open-webtoon" />
          </div>
        )}
        {!past && v.status === "approved" && (
          <div className="flex flex-wrap items-center gap-3 rounded border border-emerald-500/40 bg-emerald-500/5 p-3" data-testid="c2w-approved">
            <p className="font-semibold text-emerald-200">게시 승인됨 — 아직 게시하지 않았습니다.</p>
            <PublishOpenBtn conceptId={v.conceptId} disabled={v.running} onDone={onRefresh} />
          </div>
        )}
        {!past && (scriptGate || publishGate) && (
          <div className="rounded border border-amber-400/40 bg-amber-400/5 p-3 space-y-2" data-testid="c2w-gate">
            <p className="font-semibold text-amber-200">{scriptGate ? "★ 스크립트 승인 게이트 — 승인 전에는 이미지를 만들지 않습니다" : "★ 게시 승인 게이트"}</p>
            <input value={reason} onChange={(e) => setReason(e.target.value)} placeholder="사유(반려 시 필수)" className="w-full bg-gray-800 rounded px-2 py-1" />
            <div className="flex gap-2">
              <GateBtn tone="ok" onClick={() => onAct({ gate: scriptGate ? "script" : "publish", decision: "approve", reason: reason || undefined })} testId="c2w-approve"><Check size={14} strokeWidth={3} /> 승인</GateBtn>
              <GateBtn tone="no" onClick={() => onAct({ gate: scriptGate ? "script" : "publish", decision: "reject", reason })} testId="c2w-reject"><X size={14} strokeWidth={3} /> 반려</GateBtn>
              {scriptGate && sb && (
                <GateBtn tone="edit" onClick={() => { setDraft(JSON.stringify(sb, null, 2)); setEditing(!editing); }} testId="c2w-edit"><Pencil size={14} strokeWidth={3} /> 스크립트 수정</GateBtn>
              )}
            </div>
            {editing && (
              <div className="space-y-1">
                <textarea value={draft} onChange={(e) => setDraft(e.target.value)} rows={16} className="w-full font-mono text-[11px] bg-gray-900 rounded p-2" />
                <GateBtn
                  tone="edit"
                  onClick={async () => {
                    let storyboard: unknown;
                    try {
                      storyboard = JSON.parse(draft);
                    } catch {
                      return alert("JSON 형식이 아닙니다.");
                    }
                    await onAct({ gate: "script", decision: "edit", storyboard, reason: reason || undefined });
                    setEditing(false);
                  }}
                >
                  새 버전으로 저장(manual_edit)
                </GateBtn>
              </div>
            )}
          </div>
        )}
        {!past && (v.status === "script_approved" || v.status === "rendered") && <RunStep conceptId={v.conceptId} step={v.status === "rendered" ? "compose" : "render"} running={v.running} onStarted={onRefresh} />}

        {d.script?.outline && (
          <Block title="교육 개요">
            {d.script.outline.learningGoals.map((g) => <p key={g}>목표: {g}</p>)}
            <ol className="list-decimal ml-4 mt-1">
              {d.script.outline.beats.map((b, i) => (
                <li key={i}><span className="text-orange-300">{b.kind}{b.index !== undefined ? ` ${b.index}` : ""}</span>{b.title ? ` ${b.title} ·` : ""} {b.summary ?? b.problem ?? (b.wrong ? `${b.wrong} → ${b.right}` : "")} <span className="text-gray-500">[{b.sources.join(", ")}]</span></li>
              ))}
            </ol>
          </Block>
        )}

        {d.script && (
          <Block title={`스크립트 v${d.script.version}${d.script.manualEdit ? " (사람 수정)" : ""} · 작성 ${d.script.writerModel ?? "?"} / 검증 ${d.script.verifierModel ?? "?"} · 판정 ${d.script.verification?.verdict ?? "-"}`}>
            {(issuesBy.get("_") ?? []).map((i, k) => <IssueLine key={k} i={i} />)}
            <div className="grid gap-2 mt-2" data-testid="c2w-panels">
              {sb?.episodes.map((e, i) => (
                <div key={i} className="grid gap-2" data-testid="c2w-episode" data-episode-index={i}>
                  <div className="flex items-center justify-between" data-testid="c2w-episode-label">
                    <span className="text-[11px] font-semibold text-gray-300">epl{i + 1}</span>
                    {!past && (
                      <button type="button" className={addBtn} disabled={!!addBlock} title={addBlock || undefined} data-testid="c2w-episode-add-before" onClick={() => setAddAt({ index: i, label: `epl${i + 1} 앞에 에피소드 추가` })}>앞에 추가</button>
                    )}
                  </div>
                  {e.panels.map((p, j) => (
                    <PanelCard
                      key={p.id}
                      p={p}
                      issues={issuesBy.get(p.id) ?? []}
                      action={past ? undefined : (
                        <button type="button" className={addBtn} disabled={!!editBlock} title={editBlock || undefined} data-testid="c2w-panel-add-before" data-panel-id={p.id} onClick={() => setAddAt({ index: i, panelIndex: j, label: `${p.id} 앞에 패널 추가` })}>앞에 추가</button>
                      )}
                    />
                  ))}
                </div>
              ))}
              {!past && sb && (
                <div className="flex justify-end" data-testid="c2w-episode-add-row">
                  <button type="button" className={addBtn} disabled={!!addBlock} title={addBlock || undefined} data-testid="c2w-episode-add-after" onClick={() => setAddAt({ index: sb.episodes.length, label: "맨 뒤에 에피소드 추가" })}>뒤에 추가</button>
                </div>
              )}
            </div>
          </Block>
        )}
        {sb && <Preview sb={sb} composed={composedOf(d)} />}
      </section>
    </div>
  );
}

// 렌더(script_approved)·합성(rendered) 버튼. 유료 렌더는 예상 비용을 보고 확인해야 시작한다(서버가 다시 확인).
function RunStep({ conceptId, step, running, onStarted }: { conceptId: number; step: "render" | "compose"; running: boolean; onStarted: () => Promise<void> }) {
  const [plan, setPlan] = useState<StepPlan | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    let live = true;
    void api(`/api/c2w/jobs/${conceptId}/run?step=${step}`).then(async (res) => {
      if (!live) return;
      if (res.ok) setPlan((await res.json()) as StepPlan);
      else setNote(await errOf(res));
    });
    return () => {
      live = false;
    };
  }, [conceptId, step, running]);
  const start = async () => {
    if (!plan) return;
    const paid = step === "render" && plan.mode === "models";
    const text = step === "compose"
      ? `패널 ${plan.panels}장에 말풍선·수식을 굽고 세그먼트·썸네일을 만듭니다(모델 호출 없음). 시작할까요?`
      : paid
        ? `패널 ${plan.toRender}장을 ${plan.imageProvider} 로 그립니다${plan.boards ? `(칠판 ${plan.boards}장은 코드로, 비용 없음)` : ""}.\n예상 비용 약 $${plan.estimateUsd.toFixed(2)}(장당 추정, 재생성·글자 검사 별도), 이번 실행 예산 $${plan.budgetUsd}.\n캐릭터 바이블 v${plan.bibleVersion}. 시작할까요?`
        : `모킹으로 패널 ${plan.toRender}장을 그립니다(유료 호출 0). 시작할까요?`;
    if (!window.confirm(text)) return;
    setBusy(true);
    const res = await api(`/api/c2w/jobs/${conceptId}/run`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ step, confirmedUsd: paid ? plan.estimateUsd : undefined }) });
    setBusy(false);
    setNote(res.ok ? ((await res.json()) as { message: string }).message : await errOf(res));
    await onStarted();
  };
  const Icon = step === "render" ? Images : Layers;
  return (
    <div className="rounded border border-sky-400/30 bg-sky-400/5 p-3 space-y-1" data-testid={`c2w-run-${step}`}>
      <p className="font-semibold text-sky-200">{step === "render" ? "스크립트 승인됨 — 다음: 패널 이미지 렌더" : "렌더 완료 — 다음: 합성(말풍선·수식 굽기)"}</p>
      {plan && (
        <p className="text-gray-400">
          {step === "render"
            ? `패널 ${plan.panels}장 중 남은 ${plan.toRender}장 · 모드 ${plan.mode}${plan.mode === "models" ? ` · 예상 $${plan.estimateUsd.toFixed(2)} · 예산 $${plan.budgetUsd}` : ""}`
            : `패널 ${plan.panels}장`}
        </p>
      )}
      <button
        type="button"
        onClick={start}
        disabled={!plan?.allowed || busy || running}
        title={plan?.reason ?? undefined}
        className="flex items-center gap-1 rounded-full px-3 py-1 font-semibold text-white bg-sky-600 hover:bg-sky-500 disabled:opacity-40"
        data-testid={`c2w-run-${step}-btn`}
      >
        <Icon size={14} strokeWidth={3} /> {step === "render" ? "패널 렌더" : "합성"}
      </button>
      {plan?.reason && (
        <p className="text-amber-300">
          {plan.reason}
          {plan.reason.includes("캐릭터 바이블") && (
            <a href="/concept2webtoon/bible" data-testid="c2w-bible-fix-link" className="ml-2 text-sky-300 underline">캐릭터 바이블 만들기·승인 →</a>
          )}
        </p>
      )}
      {note && <p className="text-gray-300">{note}</p>}
    </div>
  );
}

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h3 className="text-[11px] font-bold text-gray-400 mb-1">{title}</h3>
      {children}
    </div>
  );
}

function GateBtn({ tone, onClick, children, testId }: { tone: "ok" | "no" | "edit"; onClick: () => void; children: React.ReactNode; testId?: string }) {
  const cls = { ok: "bg-emerald-600 hover:bg-emerald-500", no: "bg-red-600 hover:bg-red-500", edit: "bg-orange-500 hover:bg-orange-400" }[tone];
  return <button type="button" data-testid={testId} onClick={onClick} className={`flex items-center gap-1 rounded-full px-3 py-1 font-semibold text-white ${cls}`}>{children}</button>;
}

const viewerUrl = (conceptId: number) => `/concept2webtoon/view/${conceptId}`;

// 게시 승인됨: 게시한 뒤 새 창으로 연다. 창은 클릭 순간 먼저 열어 둔다(응답 뒤 window.open 은 팝업 차단에 걸린다)
function PublishOpenBtn({ conceptId, disabled, onDone }: { conceptId: number; disabled?: boolean; onDone: () => Promise<void> }) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const run = async () => {
    setErr(null);
    setBusy(true);
    const w = window.open("", `c2w-webtoon-${conceptId}`);
    if (w) w.opener = null;
    try {
      const res = await api(`/api/c2w/jobs/${conceptId}/publish`, { method: "POST" });
      if (!res.ok) {
        w?.close();
        setErr(await errOf(res));
        return;
      }
      if (w) w.location.href = viewerUrl(conceptId);
      else setErr("새 창이 막혔습니다. 게시는 됐으니 '웹툰 보기'를 눌러 주세요.");
      await onDone();
    } finally {
      setBusy(false);
    }
  };
  return (
    <>
      <button type="button" data-testid="c2w-publish-open" disabled={disabled || busy} onClick={() => void run()} className="flex items-center gap-1 rounded-full bg-sky-600 px-3 py-1 font-semibold text-white hover:bg-sky-500 disabled:opacity-50">
        <ExternalLink size={14} strokeWidth={3} /> {busy ? "게시 중…" : "게시하고 보기"}
      </button>
      {err && <p className="w-full text-red-400" data-testid="c2w-publish-error">{err}</p>}
    </>
  );
}

// 게시된 웹툰(뷰어 페이지)을 새 창으로 연다
function OpenWebtoonBtn({ conceptId, small, testId }: { conceptId: number; small?: boolean; testId?: string }) {
  const open = () => window.open(viewerUrl(conceptId), `c2w-webtoon-${conceptId}`, "noopener");
  const size = small ? "px-2 py-0.5 text-[10px]" : "px-3 py-1";
  return (
    <button type="button" data-testid={testId} onClick={open} className={`flex items-center gap-1 rounded-full bg-sky-600 font-semibold text-white hover:bg-sky-500 ${size}`}>
      <ExternalLink size={small ? 11 : 14} strokeWidth={3} /> 웹툰 보기
    </button>
  );
}

const IssueLine = ({ i }: { i: Issue }) => <p className={i.severity === "error" ? "text-red-400" : "text-amber-300"}>{i.severity} · {i.type} · {i.detail}{i.suggestion ? ` → ${i.suggestion}` : ""}</p>;

function PanelCard({ p, issues, action }: { p: Panel; issues: Issue[]; action?: ReactNode }) {
  return (
    <div className={`rounded border p-2 ${issues.some((i) => i.severity === "error") ? "border-red-500/50" : "border-white/10"}`}>
      <div className="flex items-center justify-between gap-2" data-testid="c2w-panel-label">
        <div className="flex gap-2 text-[10px] text-gray-400 min-w-0">
          <span className="font-mono text-gray-200">{p.id}</span><span className="text-orange-300">{p.beat}{p.index !== undefined ? ` ${p.index}` : ""}</span>{p.board && <span className="text-emerald-300">{p.board.kind === "image" ? `칠판(이미지 ${p.board.image})` : `칠판(글 ${p.board.lines?.length ?? 0}줄)`}</span>}<span>{p.shot}</span><span>{p.aspect}</span>{p.quizRole && <span>퀴즈 {p.quizRole}</span>}
        </div>
        {action}
      </div>
      <p className="text-gray-300 mt-0.5">{p.scene}</p>
      {p.board ? (
        <div className="text-emerald-200">
          {p.board.kind === "image" ? <p>판서 이미지 {p.board.image}{p.board.caption ? ` · ${p.board.caption}` : ""}</p> : p.board.lines?.map((l, k) => <MathView key={k} text={l} inline as="p" />)}
        </div>
      ) : (
        <p className="text-gray-500">그림 지시: {p.imagePrompt}</p>
      )}
      {p.bubbles.map((b, k) => (
        <div key={k} className="flex gap-1"><span className="text-sky-300 shrink-0">{b.speaker}({b.kind})</span><MathView text={b.text} inline as="span" /></div>
      ))}
      {p.narration && <MathView text={`내레이션: ${p.narration}`} className="text-gray-300" />}
      {p.formulas.map((f, k) => <MathView key={k} text={`$${f.latex}$`} className="text-gray-100" />)}
      <p className="text-gray-500 text-[10px]">alt: {p.altText}</p>
      {issues.map((i, k) => <IssueLine key={k} i={i} />)}
    </div>
  );
}

// 세로 스크롤 미리보기: 패널 이미지는 승인·렌더 뒤에 생긴다. 지금은 레이아웃(폭 800 기준 축소)과 말풍선 자리만 보여 준다.
// 현재 스크립트의 합성 패널(오래되지 않은 것) → 패널 id 별 자산 id
const composedOf = (d: Detail) =>
  new Map(d.assets.filter((a) => a.kind === "panel_composed" && !a.stale && a.script_id === d.script?.id && a.panel_id).map((a) => [a.panel_id!, a.id] as const));

function Preview({ sb, composed }: { sb: Storyboard; composed: Map<string, number> }) {
  const layout = useMemo(() => layoutStoryboard(sb), [sb]);
  const scale = 360 / layout.width;
  return (
    <Block title={`세로 스크롤 미리보기 · 세그먼트 ${layout.segments.length} · QA 경고 ${layout.qa.length}`}>
      {layout.qa.map((q, k) => <p key={k} className="text-amber-300">{q.panelId ?? ""} {q.code}: {q.detail}</p>)}
      <div className="relative bg-white/5 rounded overflow-hidden" style={{ width: 360, height: Math.max(...Object.values(layout.episodeHeights)) * scale }} data-testid="c2w-preview">
        {layout.panels.map((p) => (
          <div key={p.panelId} className="absolute left-0 border border-white/20 bg-gray-700/40" style={{ top: p.top * scale, width: p.width * scale, height: p.height * scale }} title={p.altText}>
            {composed.has(p.panelId) && (
              // eslint-disable-next-line @next/next/no-img-element -- 비공개 버킷 이미지를 API 로 프록시
              <img src={`/api/c2w/assets/${composed.get(p.panelId)}`} alt={p.altText} className="absolute inset-0 w-full h-full object-cover" data-testid="c2w-composed" />
            )}
            {!composed.has(p.panelId) && <span className="absolute bottom-0.5 right-1 text-[9px] text-gray-400 font-mono">{p.panelId}</span>}
            {!composed.has(p.panelId) && p.bubbles.map((b, k) => (
              <div key={k} className={`absolute bg-white text-black text-[8px] leading-tight p-0.5 overflow-hidden ${b.kind === "narration" ? "" : "rounded-lg"}`} style={{ left: b.rect.x * scale, top: b.rect.y * scale, width: b.rect.w * scale, height: b.rect.h * scale }}>
                {b.text}
              </div>
            ))}
          </div>
        ))}
      </div>
    </Block>
  );
}
