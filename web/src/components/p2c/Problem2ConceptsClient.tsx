"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Pencil } from "lucide-react";
import MathView from "@/components/MathView";
import UnitFormModal from "@/components/concept-examples/UnitFormModal";
import { api } from "@/lib/api";
import type { QuestionUnitSaveResponse } from "@/lib/server/questionUnitEdit";
import { ConceptSearchDock } from "@/components/p2c/ConceptSearchDock";
import { pageNumbers } from "@/lib/p2c/pageNumbers";
import type { ConceptVM, DockConceptVM, ModelPicksVM, P2cRowVM, P2cSummary } from "@/lib/server/p2cQueries";

// 기출문제 → 개념 검토(카드 #207 §14). 좌: 문제·S번호 해답, 우: Gemini·Claude 제안, 일치/JEV 결과, 수동 수정. J/K 이동, Enter 저장.
const STATUSES = ["auto_confirmed", "needs_review", "reviewed", "human_review", "pending", "overridden", "applied", "skipped_no_text", "skipped_no_solution"];
const REASONS = ["model_failed", "jev_failed", "jev_invalid", "jev_low_conf", "order_missing", "truncated", "order_tie", "candidate_fallback", "hint_conflict"];
const SOURCES = ["agreement", "jev", "manual"];
const SUBJECTS = ["COMMON", "CALCULUS", "STATISTICS", "GEOMETRY", "GA_TYPE", "NA_TYPE", "A_TYPE", "B_TYPE"];
const PAGE_SIZE = 24;
type Filters = { status: string; reason: string; source: string; subject: string; year: string };
const EMPTY: Filters = { status: "", reason: "", source: "", subject: "", year: "" };

const keyLabel = (k: number[] | null) => (k ? `과목${k[3]}·단원${k[4]}·깊이${k[5]}` : "순서 없음");

export default function Problem2ConceptsClient() {
  const [items, setItems] = useState<P2cRowVM[]>([]);
  const [total, setTotal] = useState(0);
  const [sum, setSum] = useState<P2cSummary | null>(null);
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState<Filters>(EMPTY);
  const [focus, setFocus] = useState(0);
  const [msg, setMsg] = useState<string | null>(null);
  const [all, setAll] = useState<DockConceptVM[]>([]);
  const [currentUnit, setCurrentUnit] = useState<{ problemId: number; label: string } | null>(null);
  const [dockOpen, setDockOpen] = useState(false);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const resetTop = useRef(false);
  const lockUntil = useRef(0);
  const focusRef = useRef(0);

  useEffect(() => {
    focusRef.current = focus;
  }, [focus]);

  const load = useCallback(async () => {
    const reset = resetTop.current;
    resetTop.current = false;
    const q = new URLSearchParams({ page: String(page), pageSize: String(PAGE_SIZE) });
    for (const [k, v] of Object.entries(filters)) if (v) q.set(k, v);
    const res = await api(`/api/p2c/problems?${q}`);
    const d = (await res.json().catch(() => null)) as { total: number; items: P2cRowVM[]; summary: P2cSummary; error?: string } | null;
    if (!res.ok || !d) {
      if (reset) resetTop.current = true;
      return setMsg(d?.error ?? `목록을 읽지 못했습니다 (HTTP ${res.status}).`);
    }
    if (reset) {
      // 필터·쪽이 바뀐 읽기(빈 결과 포함)만 맨 위·focus 0
      if (scrollerRef.current) scrollerRef.current.scrollTop = 0;
      setFocus(0);
    }
    setItems(d.items);
    setTotal(d.total);
    setSum(d.summary);
    if (!reset) setFocus((f) => Math.min(f, Math.max(0, d.items.length - 1)));
  }, [page, filters]);

  useEffect(() => {
    // 필터·쪽이 바뀐 읽기만 맨 위·focus 0 으로 돌린다(load 는 page/filters 가 바뀔 때만 새로 만들어진다)
    resetTop.current = true;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- 필터·쪽이 바뀌면 목록을 다시 읽는다
    void load();
  }, [load]);
  // 스크롤 컨테이너 윗변을 지나고 있는 카드를 focus 로 삼는다(J/K 직후의 프로그램 스크롤은 무시)
  useEffect(() => {
    const root = scrollerRef.current;
    if (!root || !items.length) return;
    const onScroll = () => {
      if (Date.now() < lockUntil.current) return;
      const top = root.getBoundingClientRect().top + 8;
      for (const el of root.querySelectorAll<HTMLElement>("[data-p2c-row]")) {
        const r = el.getBoundingClientRect();
        if (r.top <= top && top < r.bottom) return setFocus(Number(el.dataset.p2cRow));
      }
    };
    root.addEventListener("scroll", onScroll, { passive: true });
    return () => root.removeEventListener("scroll", onScroll);
  }, [items]);
  useEffect(() => {
    api("/api/p2c/concepts").then((r) => (r.ok ? r.json() : [])).then(setAll).catch(() => {});
  }, []);

  // J/K 이동 (입력 중이 아닐 때)
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (t.tagName === "INPUT" || t.tagName === "SELECT" || t.tagName === "TEXTAREA") return;
      if (e.key === "j" || e.key === "k") {
        const n = Math.max(0, Math.min(items.length - 1, focusRef.current + (e.key === "j" ? 1 : -1)));
        lockUntil.current = Date.now() + 300;
        focusRef.current = n;
        setFocus(n);
        document.querySelector(`[data-p2c-row="${n}"]`)?.scrollIntoView({ block: "start" });
      }
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [items.length]);

  const assign = useCallback(
    async (conceptId: string, role: "primary") => {
      if (!currentUnit) throw new Error("문제를 먼저 고르세요.");
      const res = await api("/api/p2c/assign", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ problemId: currentUnit.problemId, conceptId, role }) });
      if (!res.ok) throw new Error(((await res.json().catch(() => null)) as { error?: string } | null)?.error ?? `저장 실패 (HTTP ${res.status})`);
      await load();
    },
    [currentUnit, load]
  );
  const adders = useRef(new Map<number, (id: string) => string>());
  const registerAdder = useCallback((problemId: number, fn: ((id: string) => string) | null) => {
    if (fn) adders.current.set(problemId, fn);
    else adders.current.delete(problemId);
  }, []);
  const addSecondary = (conceptId: string) => {
    if (!currentUnit) throw new Error("문제를 먼저 고르세요.");
    const fn = adders.current.get(currentUnit.problemId);
    if (!fn) throw new Error("현재 문제가 이 목록에 없습니다.");
    return fn(conceptId);
  };
  const openDock = (row: P2cRowVM) => {
    const m = row.meta;
    const info = [m.year && `${m.year}년`, m.month && `${m.month}월`, m.exam, m.subject, m.number != null && `${m.number}번`].filter(Boolean).join(" ");
    setCurrentUnit({ problemId: row.id, label: `#${row.id}${info ? ` · ${info}` : ""}` });
    setDockOpen(true);
  };
  const setF = (k: keyof Filters, v: string) => {
    setFilters((f) => ({ ...f, [k]: v }));
    setPage(1);
  };
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <main className="flex-1 min-h-0 overflow-hidden p-3 flex flex-col gap-2 text-sm text-gray-200" data-testid="p2c">
      <div className="shrink-0 flex flex-wrap items-center gap-2">
        {(
          [
            ["status", "상태", STATUSES],
            ["reason", "사유", REASONS],
            ["source", "결정 경로", SOURCES],
            ["subject", "과목", SUBJECTS],
          ] as const
        ).map(([k, label, opts]) => (
          <select key={k} aria-label={label} value={filters[k]} onChange={(e) => setF(k, e.target.value)} className="bg-white/5 border border-white/10 rounded px-1.5 py-1 text-xs">
            <option value="">{label}: 전체</option>
            {opts.map((o) => (
              <option key={o} value={o}>{o}</option>
            ))}
          </select>
        ))}
        <input aria-label="연도" placeholder="연도" value={filters.year} onChange={(e) => setF("year", e.target.value.replace(/\D/g, ""))} className="w-16 bg-white/5 border border-white/10 rounded px-1.5 py-1 text-xs" />
        <span className="text-xs text-gray-400">{total}문항</span>
        {sum && (
          <span className="ml-auto text-xs text-gray-400" data-testid="p2c-summary">
            누적 비용 ${sum.costUsd.toFixed(4)} · JEV 호출 {sum.jevCalls} · {Object.entries(sum.statuses).map(([k, v]) => `${k} ${v}`).join(" · ")}
          </span>
        )}
      </div>
      <div className="shrink-0 flex items-center gap-1 text-xs" data-testid="p2c-pagination">
        <button disabled={page <= 1} onClick={() => setPage((p) => p - 1)} className="px-2 py-0.5 border border-white/10 rounded disabled:opacity-30">이전</button>
        {pageNumbers(page, pages).map((n, i) =>
          n === "…" ? (
            <span key={`e${i}`} className="px-1 text-gray-500">…</span>
          ) : (
            <button key={n} data-testid={`p2c-page-${n}`} aria-current={n === page ? "page" : undefined} onClick={() => setPage(n)} className={`px-2 py-0.5 border rounded ${n === page ? "bg-orange-500/80 border-orange-500 text-white" : "border-white/10"}`}>{n}</button>
          )
        )}
        <button disabled={page >= pages} onClick={() => setPage((p) => p + 1)} className="px-2 py-0.5 border border-white/10 rounded disabled:opacity-30">다음</button>
        <span className="ml-1">{page} / {pages}</span>
        <span className="ml-auto text-gray-500">J/K 이동 · Enter 수동 수정 저장</span>
      </div>
      {msg && <div className="shrink-0 text-xs text-red-300">{msg}</div>}
      {!items.length && !msg && <div className="shrink-0 text-xs text-gray-500">결과가 없습니다. CLI 로 실행하세요: npm run p2c -- run --scope pilot --call-models --write</div>}
      <div ref={scrollerRef} data-testid="p2c-scroller" className="flex-1 min-h-0 overflow-y-auto">
        {items.map((row, i) => (
          <Row key={row.id} idx={i} row={row} focused={i === focus} onFocus={() => setFocus(i)} all={all} onSaved={() => void load()} isCurrent={currentUnit?.problemId === row.id} onFab={() => openDock(row)} registerAdder={registerAdder} />
        ))}
      </div>
      <ConceptSearchDock open={dockOpen} onClose={() => setDockOpen(false)} concepts={all} currentUnit={currentUnit} onAssign={assign} onAddSecondary={addSecondary} />
    </main>
  );
}

function Row({ row, idx, focused, onFocus, all, onSaved, isCurrent, onFab, registerAdder }: { row: P2cRowVM; idx: number; focused: boolean; onFocus: () => void; all: DockConceptVM[]; onSaved: () => void; isCurrent: boolean; onFab: () => void; registerAdder: (problemId: number, fn: ((id: string) => string) | null) => void }) {
  const r = row.result;
  const [hl, setHl] = useState<Set<string>>(new Set());
  const [pick, setPick] = useState<string[]>(() => [...r.secondaryConceptIds]);
  const [outside, setOutside] = useState(false);
  const [search, setSearch] = useState("");
  const [reason, setReason] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [editOpen, setEditOpen] = useState(false);
  const [fixMsg, setFixMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const handleEdited = (result: QuestionUnitSaveResponse) => {
    setEditOpen(false);
    setFixMsg(
      result.kgSync?.error
        ? { ok: false, text: `원본은 저장했지만 KG 반영에 실패했습니다: ${result.kgSync.error}` }
        : { ok: true, text: "문제 원본을 저장했습니다." }
    );
    onSaved();
  };
  const primaryId = r.primaryConceptId;
  const secondaryKey = r.secondaryConceptIds.join(",");
  useEffect(() => {
    // 독 등으로 결과가 바뀌면 수동 수정 체크 상태를 새 결과에 맞춘다
    // eslint-disable-next-line react-hooks/set-state-in-effect -- 재조회된 결과로 초기화
    setPick(secondaryKey ? secondaryKey.split(",") : []);
  }, [primaryId, secondaryKey]);
  const concepts = useMemo(() => {
    const m = { ...row.concepts };
    const want = [...pick, ...(primaryId ? [primaryId] : []), ...(secondaryKey ? secondaryKey.split(",") : [])];
    for (const c of all) if (want.includes(c.id) && !m[c.id]) m[c.id] = c;
    return m;
  }, [row.concepts, all, pick, primaryId, secondaryKey]);
  const offered = useMemo(() => [...new Set([...(r.geminiConcepts ?? []), ...(r.claudeConcepts ?? []), ...row.candidateIds])], [r, row.candidateIds]);
    const jevModel = r.jevChoice && r.jevOptionMap ? r.jevOptionMap[r.jevChoice as "A" | "B"] : null;
  const pickRef = useRef(pick);
  useEffect(() => {
    pickRef.current = pick;
  });
  const [forceOpen, setForceOpen] = useState(false);
  const addSecondary = (conceptId: string): string => {
    const cur = pickRef.current;
    if (r.status === "applied") throw new Error("KG 에 반영된 문제는 여기서 바꾸지 않습니다.");
    if (!r.primaryConceptId) throw new Error("주 개념을 먼저 정하세요.");
    if (conceptId === r.primaryConceptId) throw new Error("이미 주 개념입니다.");
    if (cur.includes(conceptId)) throw new Error("이미 수동 수정 목록에 있습니다.");
    if (cur.length >= 2) throw new Error("보조 개념은 2개까지입니다. 수동 수정에서 하나를 빼고 다시 추가하세요.");
    pickRef.current = [...cur, conceptId];
    setPick(pickRef.current);
    setForceOpen(true);
    if (!offered.includes(conceptId)) setOutside(true);
    return "수동 수정에 보조 개념으로 추가했습니다. '저장 (overridden)'으로 저장하세요.";
  };
  const adderRef = useRef(addSecondary);
  useEffect(() => {
    adderRef.current = addSecondary;
  });
  useEffect(() => {
    registerAdder(row.id, (id) => adderRef.current(id));
    return () => registerAdder(row.id, null);
  }, [registerAdder, row.id]);
  const toggle = (id: string) => setPick((p) => (p.includes(id) ? p.filter((x) => x !== id) : p.length < 2 ? [...p, id] : p));

  const [deciding, setDeciding] = useState(false);
  const [decideErr, setDecideErr] = useState<string | null>(null);
  const decide = async (conceptId: string) => {
    setDecideErr(null);
    setDeciding(true);
    try {
      const res = await api("/api/p2c/assign", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ problemId: row.id, conceptId, role: "primary" }) });
      if (!res.ok) return setDecideErr(((await res.json().catch(() => null)) as { error?: string } | null)?.error ?? `저장 실패 (HTTP ${res.status})`);
      onSaved();
    } finally {
      setDeciding(false);
    }
  };
  const save = async () => {
    setErr(null);
    const res = await api("/api/p2c/override", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ problemId: row.id, conceptIds: pick, reason, allowOutside: outside, mode: "secondary" }) });
    if (!res.ok) return setErr(((await res.json().catch(() => null)) as { error?: string } | null)?.error ?? `저장 실패 (HTTP ${res.status})`);
    onSaved();
  };
  useEffect(() => {
    if (!focused) return;
    const h = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (t.closest?.("[data-testid=p2c-concept-dock]")) return;
      if (t.closest?.("[data-testid=unit-form-modal]")) return;
      if (e.key === "Enter" && t.tagName !== "TEXTAREA" && t.tagName !== "SELECT" && r.primaryConceptId) void save();
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  });

  const m = row.meta;
  return (
    <div data-p2c-row={idx} onClick={onFocus}>
    <div className={`grid grid-cols-2 gap-3 rounded border p-2 ${isCurrent ? "border-sky-400 bg-sky-400/5" : focused ? "border-orange-500/60 bg-white/[0.03]" : "border-white/10"}`}>
      <div className="flex flex-col gap-1.5 text-xs min-w-0">
        <div className="relative flex flex-col gap-1.5 pr-16">
          <button
            type="button"
            aria-label="수정"
            data-testid="p2c-fix-request"
            onClick={(e) => { e.stopPropagation(); onFocus(); setEditOpen(true); }}
            className="absolute top-0 right-8 flex h-7 w-7 items-center justify-center rounded-full bg-orange-500 text-white shadow-sm shadow-orange-500/30 hover:bg-orange-400 disabled:opacity-50"
          >
            <Pencil size={20} strokeWidth={3} />
          </button>
          <button
            type="button"
            aria-label="개념 검색"
            data-testid="p2c-concept-fab"
            onClick={(e) => { e.stopPropagation(); onFocus(); onFab(); }}
            className="absolute top-0 right-0 w-7 h-7 rounded-full bg-orange-500/80 text-white flex items-center justify-center hover:bg-orange-500"
          >
            🔍
          </button>
          {fixMsg && <span data-testid="p2c-fix-request-msg" className={`self-start text-[11px] ${fixMsg.ok ? "text-emerald-300" : "text-red-400"}`}>{fixMsg.text}</span>}
          {editOpen && (
            <div onClick={(e) => e.stopPropagation()}>
              <UnitFormModal legacyQuestionUnitId={row.id} conceptId={null} onClose={() => setEditOpen(false)} onSaved={handleEdited} />
            </div>
          )}
          {isCurrent && <span className="self-start px-1.5 rounded bg-sky-500/30 text-sky-200 text-[10px]">currentUnit</span>}
        <div className="flex gap-2 flex-wrap text-[11px] text-gray-400">
          <span className="font-mono text-gray-300">#{row.id}</span>
          <span>{[m.year && `${m.year}년`, m.month && `${m.month}월`, m.exam, m.subject, m.number != null && `${m.number}번`, m.points != null && `${m.points}점`].filter(Boolean).join(" · ")}</span>
          {row.truncated && <span className="text-amber-300">잘림</span>}
        </div>
        {row.problemHtml ? (
          <MathView text={row.problemHtml} html className="bg-white text-black rounded p-1.5 [&_img]:max-w-full [&_img]:bg-white" />
        ) : (
          <MathView text={row.problemText} className="bg-white text-black rounded p-1.5 whitespace-pre-wrap" />
        )}
        </div>
        {(row.steps.length > 0 || row.solutionImages.length > 0) && (
        <div className="bg-white text-black rounded p-1.5 flex flex-col gap-0.5">
          {row.steps.map((s, i) => {
            const id = /^(S\d+):/.exec(s)?.[1] ?? "";
            return (
              <div key={i} className={`rounded px-1 ${hl.has(id) ? "bg-yellow-200" : ""}`}>
                <MathView text={s} className="text-black" inline />
              </div>
            );
          })}
          {row.solutionImages.map((src) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={src} src={src} alt="해답 이미지" className="max-w-full bg-white rounded" loading="lazy" />
          ))}
        </div>
        )}
      </div>
      <div className="flex flex-col gap-2 text-xs min-w-0">
        <div className="flex flex-wrap gap-1.5 items-center">
          <span className="px-1.5 py-0.5 rounded bg-white/10" data-testid="p2c-status">{r.status}</span>
          {r.decisionSource && <span className="px-1.5 py-0.5 rounded bg-sky-500/20 text-sky-300">{r.decisionSource}</span>}
          {r.reviewReasons.map((x) => (
            <span key={x} className="px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-300">{x}</span>
          ))}
        </div>
        {(["gemini", "claude"] as const).map((name) => (
          <Proposal key={name} name={name} picks={row[name]} primary={name === "gemini" ? r.geminiPrimary : r.claudePrimary} order={name === "gemini" ? r.geminiConcepts : r.claudeConcepts} concepts={concepts} onHover={setHl} chosen={jevModel === name} showDecide={r.primaryAgree === false} onDecide={(id) => void decide(id)} decidedId={r.primaryConceptId} busy={deciding} />
        ))}
        <div className="rounded border border-white/10 p-1.5">
          {r.primaryAgree === true && <div className="text-emerald-300">주 개념 일치 → 보조 병합</div>}
          {r.primaryAgree === false && (
            <div className="text-gray-300">
              불일치 → JEV {r.jevChoice ? `${r.jevChoice}(${jevModel}) 선택, confidence ${r.jevConfidence?.toFixed(2)}, 확률 ${JSON.stringify(r.jevProbabilities)}` : "판정 전/실패"}
            </div>
          )}
          {decideErr && <div className="text-red-300" data-testid="p2c-row-error">{decideErr}</div>}
          <div className="mt-1">
            최종 주: <b className="text-orange-300">{r.primaryConceptId ? concepts[r.primaryConceptId]?.text ?? r.primaryConceptId : "-"}</b>
            {r.secondaryConceptIds.length > 0 && <> · 보조: {r.secondaryConceptIds.map((x) => concepts[x]?.text ?? x).join(" / ")}</>}
            {r.finalUnitId && <span className="text-gray-500"> · 단원 {r.finalUnitId}</span>}
          </div>
        </div>
        <details className="rounded border border-white/10 p-1.5" open={forceOpen || (focused && (r.status === "human_review" || r.status === "needs_review"))} onToggle={(e) => setForceOpen(e.currentTarget.open)}>
          <summary className="cursor-pointer text-gray-400">수동 수정 (보조 개념 0~2개, 주 개념은 유지)</summary>
          <div className="flex flex-col gap-0.5 max-h-48 overflow-auto mt-1">
            {offered.map((id) => (
              <label key={id} className="flex gap-1.5 items-start">
                <input type="checkbox" checked={pick.includes(id)} disabled={id === primaryId} onChange={() => toggle(id)} />
                <span className={pick.includes(id) ? "text-white" : "text-gray-400"}>{id === primaryId && <b className="text-orange-300">주 </b>}{concepts[id]?.text ?? id}</span>
              </label>
            ))}
            {pick.filter((id) => !offered.includes(id)).map((id) => (
              <label key={id} className="flex gap-1.5 items-start">
                <input type="checkbox" checked disabled={id === primaryId} onChange={() => toggle(id)} />
                <span className="text-white">{concepts[id]?.text ?? id}</span>
              </label>
            ))}
          </div>
          <label className="flex gap-1.5 mt-1 items-center">
            <input type="checkbox" checked={outside} onChange={(e) => setOutside(e.target.checked)} /> 후보 밖 추가
          </label>
          {outside && (
            <div className="flex flex-col gap-0.5">
              <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="개념 검색" className="bg-white/5 border border-white/10 rounded px-1.5 py-0.5" />
              {search.length >= 1 &&
                all.filter((c) => !offered.includes(c.id) && c.text.includes(search)).slice(0, 8).map((c) => (
                  <label key={c.id} className="flex gap-1.5 items-start">
                    <input type="checkbox" checked={pick.includes(c.id)} disabled={c.id === primaryId} onChange={() => toggle(c.id)} />
                    <span className="text-gray-400">{c.id === primaryId && <b className="text-orange-300">주 </b>}{c.text}</span>
                  </label>
                ))}
            </div>
          )}
          <input value={reason} onChange={(e) => setReason(e.target.value)} placeholder="사유" className="mt-1 w-full bg-white/5 border border-white/10 rounded px-1.5 py-0.5" />
          <div className="mt-1 text-gray-400">
            → 주: {primaryId ? concepts[primaryId]?.text ?? primaryId : "-"} / 보조: {pick.length ? pick.map((x) => concepts[x]?.text ?? x).join(", ") : "없음"}
          </div>
          {err && <div className="text-red-300">{err}</div>}
          <button disabled={!r.primaryConceptId} onClick={() => void save()} className="mt-1 px-2 py-0.5 rounded bg-orange-500/80 text-white disabled:opacity-30">저장 (overridden)</button>
          {!r.primaryConceptId && <span className="ml-2 text-gray-400">주 개념을 먼저 정하세요.</span>}
        </details>
      </div>
    </div>
    </div>
  );
}

function Proposal({ name, picks, primary, order, concepts, onHover, chosen, showDecide, onDecide, decidedId, busy }: { name: string; picks: ModelPicksVM | null; primary: string | null; order: string[] | null; concepts: Record<string, ConceptVM>; onHover: (s: Set<string>) => void; chosen: boolean; showDecide: boolean; onDecide: (conceptId: string) => void; decidedId: string | null; busy: boolean }) {
  const byId = new Map((picks?.concepts ?? []).map((p) => [p.id, p]));
  return (
    <div className={`rounded border p-1.5 ${chosen ? "border-sky-400/60" : "border-white/10"}`}>
      <div className="text-gray-400 mb-0.5">
        {name} {picks?.modelVersion && <span className="text-gray-600">{picks.modelVersion}</span>} {picks?.error && <span className="text-red-300">실패: {picks.error}</span>} {chosen && <span className="text-sky-300">JEV 채택</span>}
      </div>
      {(order ?? []).map((id) => {
        const p = byId.get(id);
        return (
          <div key={id} className="flex gap-1.5 items-start" onMouseEnter={() => onHover(new Set(p?.evidenceSteps ?? []))} onMouseLeave={() => onHover(new Set())}>
            {id === primary ? (
              <>
                <span className="px-1 rounded bg-orange-500/30 text-orange-200 shrink-0">주</span>
                {showDecide && (
                  <button
                    type="button"
                    data-testid={`p2c-decide-${name}`}
                    disabled={decidedId === id || busy}
                    onClick={(e) => { e.stopPropagation(); onDecide(id); }}
                    className="px-1.5 rounded-full bg-red-600 text-white text-[11px] shrink-0 hover:bg-red-500 disabled:opacity-40"
                  >
                    결정
                  </button>
                )}
              </>
            ) : <span className="px-1 text-gray-600 shrink-0">보</span>}
            <span className="flex-1">{concepts[id]?.text ?? id}</span>
            <span className="text-gray-500 shrink-0">{keyLabel(concepts[id]?.orderKey ?? null)} · {p ? p.prob.toFixed(2) : "-"} · {(p?.evidenceSteps ?? []).join(",")}</span>
          </div>
        );
      })}
    </div>
  );
}
