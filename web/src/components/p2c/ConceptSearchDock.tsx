"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { KeyboardEvent, PointerEvent } from "react";
import MathView from "@/components/MathView";
import { clampDockWidth, dockMaxWidth, DOCK_DEFAULT_WIDTH, DOCK_MIN_WIDTH } from "@/lib/p2c/dockWidth";
import { gradeLabel, SUBJECT_GROUPS, subjectGroupOf, type SubjectGroup } from "@/lib/p2c/subjectGroups";
import type { DockConceptVM } from "@/lib/server/p2cQueries";

// 개념 검색 독(tutor-web ConceptListMenu 이식): 기초·고등 전환 → 과목 칩 → 단원 칩 → 개념 드롭다운 → 제목·설명 → 주/보조 지정
type Props = {
  open: boolean;
  onClose: () => void;
  concepts: DockConceptVM[];
  currentUnit: { problemId: number; label: string } | null;
  onAssign: (conceptId: string, role: "primary") => Promise<void>;
  onAddSecondary: (conceptId: string) => string;
};

const byOrder = (a: number | null, b: number | null) => (a ?? Infinity) - (b ?? Infinity);
const cmpKey = (a: number[] | null, b: number[] | null) => {
  if (!a || !b) return a ? -1 : b ? 1 : 0;
  for (let i = 0; i < Math.max(a.length, b.length); i++) if ((a[i] ?? 0) !== (b[i] ?? 0)) return (a[i] ?? 0) - (b[i] ?? 0);
  return 0;
};

export function ConceptSearchDock({ open, onClose, concepts, currentUnit, onAssign, onAddSecondary }: Props) {
  const [group, setGroup] = useState<SubjectGroup>("고등");
  const [subjectId, setSubjectId] = useState<string | null>(null);
  const [unitId, setUnitId] = useState<string | null>(null);
  const [conceptId, setConceptId] = useState<string | null>(null);
  const [listOpen, setListOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [ok, setOk] = useState<string | null>(null);

  const [width, setWidth] = useState(DOCK_DEFAULT_WIDTH);
  const [vw, setVw] = useState(1920);
  const drag = useRef<{ x: number; w: number } | null>(null);

  useEffect(() => {
    const sync = () => {
      setVw(window.innerWidth);
      setWidth((w) => clampDockWidth(w, window.innerWidth));
    };
    sync();
    window.addEventListener("resize", sync);
    return () => window.removeEventListener("resize", sync);
  }, []);
  useEffect(() => () => { document.body.style.userSelect = ""; }, []);

  const endDrag = (e: PointerEvent<HTMLDivElement>) => {
    e.stopPropagation();
    if (!drag.current) return;
    drag.current = null;
    document.body.style.userSelect = "";
  };
  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { x: e.clientX, w: width };
    document.body.style.userSelect = "none";
  };
  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    e.stopPropagation();
    if (!drag.current) return;
    setWidth(clampDockWidth(drag.current.w + (drag.current.x - e.clientX), window.innerWidth));
  };
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    e.stopPropagation();
    const max = dockMaxWidth(window.innerWidth);
    let next: number;
    if (e.key === "ArrowLeft") next = width + 16;
    else if (e.key === "ArrowRight") next = width - 16;
    else if (e.key === "Home") next = DOCK_MIN_WIDTH;
    else if (e.key === "End") next = max;
    else return;
    e.preventDefault();
    setWidth(clampDockWidth(next, window.innerWidth));
  };

  const allSubjects = useMemo(() => {
    const m = new Map<string, { id: string; name: string; order: number | null; group: SubjectGroup }>();
    for (const c of concepts)
      if (c.subjectId && !m.has(c.subjectId)) m.set(c.subjectId, { id: c.subjectId, name: c.subjectName ?? c.subjectId, order: c.subjectOrder, group: subjectGroupOf(c.subjectId) });
    return [...m.values()].sort((a, b) => byOrder(a.order, b.order));
  }, [concepts]);
  const groups = SUBJECT_GROUPS.filter((g) => allSubjects.some((s) => s.group === g));
  const subjects = allSubjects.filter((s) => s.group === group);
  // 중등 단원은 학년 → 영역 안 단원 번호 순(order 는 영역 안 순서라 학년이 앞)
  const units = useMemo(() => {
    const m = new Map<string, { id: string; name: string; order: number | null; grade: number | null }>();
    for (const c of concepts)
      if (c.subjectId === subjectId && c.unitId && !m.has(c.unitId)) m.set(c.unitId, { id: c.unitId, name: c.unitName ?? c.unitId, order: c.unitOrder, grade: c.unitGrade });
    return [...m.values()].sort((a, b) => (a.grade ?? 0) - (b.grade ?? 0) || byOrder(a.order, b.order));
  }, [concepts, subjectId]);
  const list = useMemo(() => (unitId ? concepts.filter((c) => c.unitId === unitId).sort((a, b) => cmpKey(a.orderKey, b.orderKey)) : []), [concepts, unitId]);
  const selected = conceptId ? concepts.find((c) => c.id === conceptId) ?? null : null;

  if (!open) return null;

  const assign = async (role: "primary") => {
    if (!selected) return;
    setBusy(true);
    setErr(null);
    setOk(null);
    try {
      await onAssign(selected.id, role);
      setOk("주 개념으로 지정했습니다");
    } catch (e) {
      setErr(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  };
  const addSecondary = () => {
    if (!selected) return;
    setErr(null);
    setOk(null);
    try {
      setOk(onAddSecondary(selected.id));
    } catch (e) {
      setErr(e instanceof Error ? e.message : String(e));
    }
  };
  const chip = (on: boolean) => `px-2 py-0.5 rounded border text-xs ${on ? "bg-orange-500/80 border-orange-400 text-white" : "border-white/10 text-gray-300 hover:bg-white/10"}`;
  const disabled = !selected || !currentUnit || busy;

  return (
    <aside data-testid="p2c-concept-dock" style={{ width: `${width}px` }} className="fixed right-0 top-14 bottom-0 z-40 bg-neutral-900 border-l border-white/10 text-xs text-gray-200 shadow-xl">
      <div
        data-testid="p2c-dock-handle"
        role="separator"
        aria-orientation="vertical"
        aria-label="독 너비 조절"
        aria-valuenow={width}
        aria-valuemin={DOCK_MIN_WIDTH}
        aria-valuemax={dockMaxWidth(vw)}
        tabIndex={0}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onKeyDown={onKeyDown}
        className="group absolute left-0 top-1/2 -translate-y-1/2 -translate-x-1/2 z-20 flex h-12 w-3 cursor-col-resize touch-none items-center justify-center outline-none"
      >
        <div className="h-12 w-1.5 rounded-full bg-white/30 group-hover:bg-orange-400 group-focus-visible:ring-2 group-focus-visible:ring-orange-400" />
      </div>
      <div className="flex h-full flex-col gap-2 p-3 overflow-auto">
      <div className="flex items-start gap-2">
        <div className="flex-1 min-w-0" data-testid="p2c-dock-header">
          {currentUnit ? <span className="font-mono text-gray-100">{currentUnit.label}</span> : <span className="text-gray-500">문제 카드의 FAB 로 문제를 고르세요</span>}
        </div>
        <button aria-label="닫기" onClick={onClose} className="px-1.5 text-gray-400 hover:text-white">✕</button>
      </div>
      {groups.length > 1 && (
        <div className="flex self-start rounded border border-white/10 overflow-hidden" role="tablist" data-testid="p2c-dock-groups">
          {groups.map((g) => (
            <button
              key={g}
              role="tab"
              aria-selected={g === group}
              className={`px-3 py-0.5 text-xs ${g === group ? "bg-white/15 text-white" : "text-gray-400 hover:bg-white/10"}`}
              onClick={() => { setGroup(g); setSubjectId(null); setUnitId(null); setConceptId(null); setListOpen(false); }}
            >
              {g}
            </button>
          ))}
        </div>
      )}
      <div className="flex flex-wrap gap-1" data-testid="p2c-dock-subjects">
        {subjects.map((s) => (
          <button key={s.id} className={chip(s.id === subjectId)} onClick={() => { setSubjectId(s.id); setUnitId(null); setConceptId(null); setListOpen(false); }}>{s.name}</button>
        ))}
      </div>
      <div className="flex flex-wrap gap-1" data-testid="p2c-dock-units">
        {units.map((u) => (
          <button key={u.id} className={chip(u.id === unitId)} onClick={() => { setUnitId(u.id); setConceptId(null); setListOpen(false); }}>
            {gradeLabel(u.grade) && <span className="mr-1 opacity-60">{gradeLabel(u.grade)}</span>}
            {u.name}
          </button>
        ))}
      </div>
      <div className="flex gap-2">
        <button disabled={disabled} onClick={() => void assign("primary")} className="px-2 py-1 rounded bg-orange-500/80 text-white disabled:opacity-30">주 개념</button>
        <button disabled={disabled} onClick={addSecondary} className="px-2 py-1 rounded bg-sky-600/80 text-white disabled:opacity-30">보조 개념</button>
      </div>
      <div className="relative">
        <button className="w-full text-left px-2 py-1 rounded border border-white/10 bg-white/5" onClick={() => setListOpen((v) => !v)}>
          {selected?.title ?? "개념 목록"}
        </button>
        {listOpen && (
          <div className="absolute left-0 right-0 z-10 max-h-64 overflow-auto rounded border border-white/10 bg-neutral-800" data-testid="p2c-dock-list">
            {list.map((c) => (
              <button key={c.id} className="block w-full text-left px-2 py-1 hover:bg-white/10" onClick={() => { setConceptId(c.id); setListOpen(false); }}>{c.title}</button>
            ))}
            {!list.length && <div className="px-2 py-1 text-gray-500">단원을 고르세요</div>}
          </div>
        )}
      </div>
      {selected && (
        <div className="flex flex-col gap-1 rounded border border-gray-300 bg-white text-black p-2" data-testid="p2c-dock-preview">
          <MathView text={selected.title} className="font-bold text-black" />
          {selected.statement && <MathView text={selected.statement} className="text-black whitespace-pre-wrap" />}
        </div>
      )}
      {err && <div className="text-red-400" data-testid="p2c-dock-error">{err}</div>}
      {ok && !err && <div className="text-emerald-300" data-testid="p2c-dock-ok">{ok}</div>}
      </div>
    </aside>
  );
}

export default ConceptSearchDock;
