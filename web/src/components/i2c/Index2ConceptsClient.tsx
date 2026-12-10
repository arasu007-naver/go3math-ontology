"use client";

import { runBindFlow, type BindPost } from "@/lib/i2c/bindFlow";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Wrench } from "lucide-react";
import MathView from "@/components/MathView";
import { api } from "@/lib/api";
import type { ApplySummary } from "@/lib/i2c/apply";
import { ConceptSearchDock } from "@/components/p2c/ConceptSearchDock";
import { pageNumbers } from "@/lib/p2c/pageNumbers";
import type { ConceptVM, DockConceptVM, I2cRowVM, I2cSummary, ModelPicksVM } from "@/lib/server/i2cQueries";

// 색인 → 개념 검토(카드 #236 §14). 좌: 용어·색인 정의·딕셔너리·플래시카드·퀴즈, 우: Gemini·Claude 제안, 일치/JEV 결과, 수동 수정. J/K 이동, Enter 저장.
const STATUSES = ["auto_confirmed", "needs_review", "reviewed", "human_review", "pending", "overridden", "applied", "skipped_no_term"];
const REASONS = ["model_failed", "jev_failed", "jev_invalid", "jev_low_conf", "order_missing", "truncated", "bundle_incomplete", "math_external"];
const SOURCES = ["agreement", "jev", "manual"];
const DOMAINS = [["internal", "수학 내적"], ["external", "수학 외적"]] as const;
const PAGE_SIZE = 24;
type Filters = { status: string; reason: string; source: string; book: string; chapter: string; domain: string };
const EMPTY: Filters = { status: "", reason: "", source: "", book: "", chapter: "", domain: "" };
const NONE = "__none__"; // "개념 없음"

const keyLabel = (k: number[] | null) => (k ? `과목${k[3]}·단원${k[4]}·깊이${k[5]}` : "순서 없음");
const errOf = async (res: Response) => ((await res.json().catch(() => null)) as { error?: string } | null)?.error ?? `저장 실패 (HTTP ${res.status})`;

export default function Index2ConceptsClient() {
  const [items, setItems] = useState<I2cRowVM[]>([]);
  const [total, setTotal] = useState(0);
  const [sum, setSum] = useState<I2cSummary | null>(null);
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState<Filters>(EMPTY);
  const [focus, setFocus] = useState(0);
  const [msg, setMsg] = useState<string | null>(null);
  const [all, setAll] = useState<DockConceptVM[]>([]);
  const [currentUnit, setCurrentUnit] = useState<{ problemId: number; label: string } | null>(null);
  const [dockOpen, setDockOpen] = useState(false);
  const [binding, setBinding] = useState(false);
  const [bindMsg, setBindMsg] = useState<string | null>(null);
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
    const res = await api(`/api/i2c/items?${q}`);
    const d = (await res.json().catch(() => null)) as { total: number; items: I2cRowVM[]; summary: I2cSummary; error?: string } | null;
    if (!res.ok || !d) {
      if (reset) resetTop.current = true;
      return setMsg(d?.error ?? `목록을 읽지 못했습니다 (HTTP ${res.status}).`);
    }
    setMsg(null);
    if (reset) {
      if (scrollerRef.current) scrollerRef.current.scrollTop = 0;
      setFocus(0);
    }
    setItems(d.items);
    setTotal(d.total);
    setSum(d.summary);
    if (!reset) setFocus((f) => Math.min(f, Math.max(0, d.items.length - 1)));
  }, [page, filters]);

  const bind = async () => {
    setBinding(true);
    setBindMsg(null);
    try {
      const post: BindPost = async (write) => {
        const res = await api("/api/i2c/bind", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ write }) });
        const d = (await res.json().catch(() => null)) as (ApplySummary & { error?: string }) | null;
        if (!res.ok || !d) return { ok: false, error: d?.error ?? `Bind 실패 (HTTP ${res.status})` };
        return { ok: true, summary: d };
      };
      const r = await runBindFlow(post, (t) => window.confirm(t));
      if (r.kind === "error") setMsg(r.message);
      else if (r.kind === "empty") setBindMsg(r.message);
      else if (r.kind === "done") {
        setBindMsg(r.message);
        await load();
      }
    } catch (e) {
      setMsg(e instanceof Error ? e.message : String(e));
    } finally {
      setBinding(false);
    }
  };

  useEffect(() => {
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
      for (const el of root.querySelectorAll<HTMLElement>("[data-i2c-row]")) {
        const r = el.getBoundingClientRect();
        if (r.top <= top && top < r.bottom) return setFocus(Number(el.dataset.i2cRow));
      }
    };
    root.addEventListener("scroll", onScroll, { passive: true });
    return () => root.removeEventListener("scroll", onScroll);
  }, [items]);
  useEffect(() => {
    api("/api/i2c/concepts").then((r) => (r.ok ? r.json() : [])).then(setAll).catch(() => {});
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
        document.querySelector(`[data-i2c-row="${n}"]`)?.scrollIntoView({ block: "start" });
      }
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [items.length]);

  const assign = useCallback(
    async (conceptId: string, role: "primary") => {
      if (!currentUnit) throw new Error("색인을 먼저 고르세요.");
      const res = await api("/api/i2c/assign", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ indexId: currentUnit.problemId, conceptId, role }) });
      if (!res.ok) throw new Error(await errOf(res));
      await load();
    },
    [currentUnit, load]
  );
  const addSecondary = useCallback(
    (conceptId: string) => {
      if (!currentUnit) throw new Error("색인을 먼저 고르세요.");
      void (async () => {
        const res = await api("/api/i2c/assign", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ indexId: currentUnit.problemId, conceptId, role: "secondary" }) });
        if (!res.ok) setMsg(await errOf(res));
        else await load();
      })();
      return "관련 개념으로 저장을 요청했습니다.";
    },
    [currentUnit, load]
  );
  const setF = (k: keyof Filters, v: string) => {
    setFilters((f) => ({ ...f, [k]: v, ...(k === "book" ? { chapter: "" } : {}) }));
    setPage(1);
  };
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const sel = "bg-white/5 border border-white/10 rounded px-1.5 py-1 text-xs";

  return (
    <main className="flex-1 min-h-0 overflow-hidden p-3 flex flex-col gap-2 text-sm text-gray-200" data-testid="i2c">
      <div className="shrink-0 flex flex-wrap items-center gap-2">
        {(
          [
            ["status", "상태", STATUSES.map((x) => [x, x])],
            ["reason", "사유", REASONS.map((x) => [x, x])],
            ["source", "결정 경로", SOURCES.map((x) => [x, x])],
            ["book", "도서", (sum?.books ?? []).map((x) => [x, x])],
            ["chapter", "단원", (sum?.chapters ?? []).map((x) => [x, x])],
            ["domain", "내적/외적", DOMAINS.map(([v, l]) => [v, l])],
          ] as const
        ).map(([k, label, opts]) => (
          <select key={k} aria-label={label} value={filters[k]} onChange={(e) => setF(k, e.target.value)} className={sel}>
            <option value="">{label}: 전체</option>
            {opts.map(([v, l]) => (
              <option key={v} value={v}>{l}</option>
            ))}
          </select>
        ))}
        <span className="text-xs text-gray-400">{total}건</span>
        {sum && (
          <span className="ml-auto text-xs text-gray-400" data-testid="i2c-summary">
            누적 비용 ${sum.costUsd.toFixed(4)} · JEV 호출 {sum.jevCalls} · {Object.entries(sum.statuses).map(([k, v]) => `${k} ${v}`).join(" · ")}
          </span>
        )}
      </div>
      <div className="shrink-0 flex items-center gap-1 text-xs" data-testid="i2c-pagination">
        <button disabled={page <= 1} onClick={() => setPage((p) => p - 1)} className="px-2 py-0.5 border border-white/10 rounded disabled:opacity-30">이전</button>
        {pageNumbers(page, pages).map((n, i) =>
          n === "…" ? (
            <span key={`e${i}`} className="px-1 text-gray-500">…</span>
          ) : (
            <button key={n} data-testid={`i2c-page-${n}`} aria-current={n === page ? "page" : undefined} onClick={() => setPage(n)} className={`px-2 py-0.5 border rounded ${n === page ? "bg-orange-500/80 border-orange-500 text-white" : "border-white/10"}`}>{n}</button>
          )
        )}
        <button disabled={page >= pages} onClick={() => setPage((p) => p + 1)} className="px-2 py-0.5 border border-white/10 rounded disabled:opacity-30">다음</button>
        <span className="ml-1">{page} / {pages}</span>
        <button type="button" data-testid="i2c-bind" disabled={binding} onClick={() => void bind()} className="px-2 py-0.5 rounded text-xs bg-emerald-600/80 text-white disabled:opacity-30">{binding ? "Bind 중…" : "Bind"}</button>
        <span className="ml-auto text-gray-500">J/K 이동 · Enter 수동 수정 저장</span>
      </div>
      {msg && <div className="shrink-0 text-xs text-red-300">{msg}</div>}
      {bindMsg && <div className="shrink-0 text-xs text-emerald-300" data-testid="i2c-bind-result">{bindMsg}</div>}
      {!items.length && !msg && <div className="shrink-0 text-xs text-gray-500">결과가 없습니다. CLI 로 실행하세요: npm run i2c -- run --scope bundled --call-models --write</div>}
      <div ref={scrollerRef} data-testid="i2c-scroller" className="flex-1 min-h-0 overflow-y-auto">
        {items.map((row, i) => (
          <Row key={row.id} idx={i} row={row} focused={i === focus} onFocus={() => setFocus(i)} all={all} onSaved={() => void load()} isCurrent={currentUnit?.problemId === row.id}
            onFab={() => { setCurrentUnit({ problemId: row.id, label: `#${row.id} · ${row.item?.term ?? ""}` }); setDockOpen(true); }} />
        ))}
      </div>
      <ConceptSearchDock open={dockOpen} onClose={() => setDockOpen(false)} concepts={all} currentUnit={currentUnit} onAssign={assign} onAddSecondary={addSecondary} />
    </main>
  );
}

function Row({ row, idx, focused, onFocus, all, onSaved, isCurrent, onFab }: { row: I2cRowVM; idx: number; focused: boolean; onFocus: () => void; all: DockConceptVM[]; onSaved: () => void; isCurrent: boolean; onFab: () => void }) {
  const r = row.result;
  const it = row.item;
  const [hl, setHl] = useState<Set<string>>(new Set());
  const [primaryPick, setPrimaryPick] = useState<string>(r.primaryConceptId ?? NONE);
  const [secPick, setSecPick] = useState<string[]>(() => [...r.secondaryConceptIds]);
  const [outside, setOutside] = useState(false);
  const [search, setSearch] = useState("");
  const [reason, setReason] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [deciding, setDeciding] = useState(false);
  // 수정요청: 이 색인 항목에 연결된(저장된) 주 개념을 apiv3 MATH_CONCEPT 로 보낸다
  const [fixBusy, setFixBusy] = useState(false);
  const [fixDone, setFixDone] = useState(false);
  const [fixErr, setFixErr] = useState<string | null>(null);
  const sendFix = async () => {
    setFixBusy(true);
    setFixErr(null);
    try {
      const res = await api("/api/i2c/fix-request", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ indexId: row.id }) });
      if (res.ok) setFixDone(true);
      else setFixErr(((await res.json().catch(() => null)) as { error?: string } | null)?.error ?? `수정 요청 실패 (HTTP ${res.status})`);
    } catch (e) {
      setFixErr(e instanceof Error ? e.message : String(e));
    } finally {
      setFixBusy(false);
    }
  };
  const secondaryKey = r.secondaryConceptIds.join(",");
  useEffect(() => {
    // 결과가 바뀌면(독·결정 버튼·재조회) 수동 수정 상태를 새 결과에 맞춘다
    // eslint-disable-next-line react-hooks/set-state-in-effect -- 재조회된 결과로 초기화
    setPrimaryPick(r.primaryConceptId ?? NONE);
    setSecPick(secondaryKey ? secondaryKey.split(",") : []);
  }, [r.primaryConceptId, secondaryKey]);
  const concepts = useMemo(() => {
    const m: Record<string, ConceptVM> = { ...row.concepts };
    for (const c of all) if ((c.id === primaryPick || secPick.includes(c.id)) && !m[c.id]) m[c.id] = c;
    return m;
  }, [row.concepts, all, primaryPick, secPick]);
  const text = (id: string) => concepts[id]?.text ?? id;
  const offered = useMemo(
    () => [...new Set([...[r.geminiPrimary, r.claudePrimary].filter((x): x is string => !!x), ...(r.geminiSecondary ?? []), ...(r.claudeSecondary ?? []), ...row.candidateIds])],
    [r, row.candidateIds]
  );
  const toggle = (id: string) => setSecPick((p) => (p.includes(id) ? p.filter((x) => x !== id) : p.length < 2 ? [...p, id] : p));

  const decide = async (conceptId: string | null) => {
    if (!conceptId) return;
    setErr(null);
    setDeciding(true);
    try {
      const res = await api("/api/i2c/assign", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ indexId: row.id, conceptId, role: "primary" }) });
      if (!res.ok) return setErr(await errOf(res));
      onSaved();
    } finally {
      setDeciding(false);
    }
  };
  const save = async () => {
    setErr(null);
    const primary = primaryPick === NONE ? null : primaryPick;
    const res = await api("/api/i2c/override", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ indexId: row.id, primary, secondary: primary ? secPick.filter((x) => x !== primary) : [], reason, allowOutside: outside }),
    });
    if (!res.ok) return setErr(await errOf(res));
    setReason("");
    onSaved();
  };
  const saveRef = useRef(save);
  useEffect(() => {
    saveRef.current = save;
  });
  useEffect(() => {
    if (!focused) return;
    const h = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (t.closest?.("[data-testid=p2c-concept-dock]")) return;
      if (e.key === "Enter" && t.tagName !== "TEXTAREA" && t.tagName !== "SELECT" && t.tagName !== "BUTTON") void saveRef.current();
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [focused]);

  const hlc = (code: string) => (hl.has(code) ? "bg-yellow-200" : "");
  const d = it?.dictionary;
  return (
    <div data-i2c-row={idx} onClick={onFocus}>
      <div className={`grid grid-cols-2 gap-3 rounded border p-2 ${isCurrent ? "border-sky-400 bg-sky-400/5" : focused ? "border-orange-500/60 bg-white/[0.03]" : "border-white/10"}`}>
        <div className="flex flex-col gap-1.5 text-xs min-w-0">
          <div className="relative flex flex-col gap-1 pr-16">
            <button
              type="button"
              aria-label="수정 요청"
              title={r.primaryConceptId ? "연결된 주 개념 수정 요청" : "연결된 주 개념이 없습니다"}
              data-testid="i2c-fix-request"
              disabled={fixBusy || !r.primaryConceptId}
              onClick={(e) => { e.stopPropagation(); onFocus(); void sendFix(); }}
              className="absolute top-0 right-8 flex h-7 w-7 items-center justify-center rounded-full bg-orange-500 text-white shadow-sm shadow-orange-500/30 hover:bg-orange-400 disabled:opacity-50"
            >
              <Wrench size={20} strokeWidth={3} fill={fixDone ? "currentColor" : "none"} />
            </button>
            <button type="button" aria-label="개념 검색" data-testid="i2c-concept-fab" onClick={(e) => { e.stopPropagation(); onFocus(); onFab(); }}
              className="absolute top-0 right-0 w-7 h-7 rounded-full bg-orange-500/80 text-white flex items-center justify-center hover:bg-orange-500">🔍</button>
            {fixDone && <span data-testid="i2c-fix-request-msg" className="self-start text-[11px] text-emerald-300">수정 요청을 보냈습니다</span>}
            {fixErr && <span data-testid="i2c-fix-request-msg" className="self-start text-[11px] text-red-400">{fixErr}</span>}
            {isCurrent && <span className="self-start px-1.5 rounded bg-sky-500/30 text-sky-200 text-[10px]">currentUnit</span>}
            <div className="flex gap-2 flex-wrap text-[11px] text-gray-400">
              <span className="font-mono text-gray-300">#{row.id}</span>
              {it && <span>{[it.bookTitle ?? it.bookStem, it.chapterTitle, it.category].filter(Boolean).join(" · ")}</span>}
              {it && <span className={it.domain === "math_external" ? "text-amber-300" : ""}>{it.domain === "math_external" ? "수학 외적" : "수학 내적"}</span>}
              {it?.truncated && <span className="text-amber-300">잘림</span>}
              {it?.bundleIncomplete && <span className="text-amber-300">묶음 없음</span>}
            </div>
            <div className="text-base font-semibold text-white" data-testid="i2c-term">{it?.term ?? "(원본 없음)"}</div>
          </div>
          {it && (
            <div className="bg-white text-black rounded p-1.5 flex flex-col gap-1">
              <div className={`rounded px-1 ${hlc("INDEX")}`}>
                <b>[INDEX]</b> {it.indexDefinition ? <MathView text={it.indexDefinition} className="text-black" inline /> : <span className="text-gray-500">정의 없음</span>}
                {it.formula && <div><MathView text={it.formula} className="text-black" /></div>}
              </div>
              {d && (
                <div className={`rounded px-1 ${hlc("DICT")}`}>
                  <b>[DICT]</b> <MathView text={d.definition} className="text-black" inline />
                  {d.englishTerm && <div className="text-gray-600">{d.englishTerm}</div>}
                  {d.formula && <div><MathView text={d.formula} className="text-black" /></div>}
                  {d.geometricMeaning && <div>기하적 의미: <MathView text={d.geometricMeaning} className="text-black" inline /></div>}
                  {d.theorems.length > 0 && <div>정리: {d.theorems.map(String).join(" | ")}</div>}
                  {d.misconceptions.length > 0 && <div>오개념: {d.misconceptions.join(" | ")}</div>}
                  {d.examples.length > 0 && <div>예: {d.examples.map(String).join(" | ")}</div>}
                  {(d.prerequisites.length > 0 || d.subsequent.length > 0) && <div className="text-gray-600">선수: {d.prerequisites.join(", ") || "-"} / 후속: {d.subsequent.join(", ") || "-"}</div>}
                </div>
              )}
              {it.flashcards.map((c, i) => (
                <div key={`fc${i}`} className={`rounded px-1 ${hlc(`FC${i + 1}`)}`}>
                  <b>[FC{i + 1}]</b> <MathView text={c.front} className="text-black" inline /> → <MathView text={c.back} className="text-black" inline />
                  {c.hint && <span className="text-gray-600"> (힌트: {c.hint})</span>}
                </div>
              ))}
              {it.quizzes.map((q, i) => (
                <div key={`q${i}`} className={`rounded px-1 ${hlc(`Q${i + 1}`)}`}>
                  <b>[Q{i + 1}]</b> <MathView text={q.question} className="text-black" inline />
                  <div className="text-gray-700">답안: <MathView text={q.answer} className="text-black" inline /></div>
                </div>
              ))}
            </div>
          )}
        </div>
        <div className="flex flex-col gap-2 text-xs min-w-0">
          <div className="flex flex-wrap gap-1.5 items-center">
            <span className="px-1.5 py-0.5 rounded bg-white/10" data-testid="i2c-status">{r.status}</span>
            {r.decisionSource && <span className="px-1.5 py-0.5 rounded bg-sky-500/20 text-sky-300">{r.decisionSource}</span>}
            {r.unbound && <span className="px-1.5 py-0.5 rounded bg-gray-500/30 text-gray-300">개념 없음(unbound)</span>}
            {r.reviewReasons.map((x) => (
              <span key={x} className="px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-300">{x}</span>
            ))}
          </div>
          {(["gemini", "claude"] as const).map((name) => (
            <Proposal key={name} name={name} picks={row[name]} concepts={concepts} onHover={setHl} chosen={row.jevModel === name} showDecide={r.primaryAgree === false}
              onDecide={(id) => void decide(id)} decidedId={r.primaryConceptId} busy={deciding} locked={r.status === "applied"} />
          ))}
          <div className="rounded border border-white/10 p-1.5">
            {r.primaryAgree === true && <div className="text-emerald-300">{r.unbound ? "둘 다 해당 개념 없음 → 확정(unbound)" : "주 개념 일치 → 관련 개념 병합"}</div>}
            {r.primaryAgree === false && (
              <div className="text-gray-300">
                주 개념 불일치 → JEV {r.jevChoice ? `${r.jevChoice}(${row.jevModel}) 선택, confidence ${r.jevConfidence?.toFixed(2)}, 확률 ${JSON.stringify(r.jevProbabilities)}` : "판정 전/실패"}
                {r.jevOptionMap && <span className="text-gray-500"> · A={r.jevOptionMap.A}, B={r.jevOptionMap.B}</span>}
              </div>
            )}
            <div className="mt-1">
              최종 주: <b className="text-orange-300">{r.primaryConceptId ? text(r.primaryConceptId) : "-"}</b>
              {r.secondaryConceptIds.length > 0 && <> · 관련: {r.secondaryConceptIds.map(text).join(" / ")}</>}
            </div>
          </div>
          <details className="rounded border border-white/10 p-1.5" open={focused && (r.status === "human_review" || r.status === "needs_review")}>
            <summary className="cursor-pointer text-gray-400">수동 수정 (주 0~1, 관련 0~2, 개념 없음 가능)</summary>
            <div className="flex flex-col gap-0.5 max-h-48 overflow-auto mt-1">
              <label className="flex gap-1.5 items-start">
                <input type="radio" name={`p-${row.id}`} checked={primaryPick === NONE} onChange={() => setPrimaryPick(NONE)} />
                <span className={primaryPick === NONE ? "text-white" : "text-gray-400"}>개념 없음</span>
              </label>
              {[...new Set([...offered, ...(primaryPick !== NONE ? [primaryPick] : []), ...secPick])].map((id) => (
                <div key={id} className="flex gap-2 items-start">
                  <label className="flex gap-1 items-start shrink-0">
                    <input type="radio" name={`p-${row.id}`} checked={primaryPick === id} onChange={() => setPrimaryPick(id)} /> 주
                  </label>
                  <label className="flex gap-1 items-start flex-1 min-w-0">
                    <input type="checkbox" checked={secPick.includes(id)} disabled={primaryPick === id} onChange={() => toggle(id)} />
                    <span className={primaryPick === id || secPick.includes(id) ? "text-white" : "text-gray-400"}>{text(id)}</span>
                  </label>
                </div>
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
                    <div key={c.id} className="flex gap-2 items-start">
                      <label className="flex gap-1 shrink-0"><input type="radio" name={`p-${row.id}`} checked={primaryPick === c.id} onChange={() => setPrimaryPick(c.id)} /> 주</label>
                      <label className="flex gap-1 flex-1 min-w-0"><input type="checkbox" checked={secPick.includes(c.id)} disabled={primaryPick === c.id} onChange={() => toggle(c.id)} /><span className="text-gray-400">{c.text}</span></label>
                    </div>
                  ))}
              </div>
            )}
            <input value={reason} onChange={(e) => setReason(e.target.value)} placeholder="사유" className="mt-1 w-full bg-white/5 border border-white/10 rounded px-1.5 py-0.5" />
            <div className="mt-1 text-gray-400">
              → 주: {primaryPick === NONE ? "개념 없음" : text(primaryPick)} / 관련: {primaryPick !== NONE && secPick.filter((x) => x !== primaryPick).length ? secPick.filter((x) => x !== primaryPick).map(text).join(", ") : "없음"}
            </div>
            {err && <div className="text-red-300" data-testid="i2c-row-error">{err}</div>}
            <button disabled={r.status === "applied"} onClick={() => void save()} className="mt-1 px-2 py-0.5 rounded bg-orange-500/80 text-white disabled:opacity-30">저장 (overridden)</button>
            {r.status === "applied" && <span className="ml-2 text-gray-400">KG 에 반영된 색인은 바꾸지 않습니다.</span>}
          </details>
          {row.overrides.length > 0 && (
            <div className="rounded border border-white/10 p-1.5 text-gray-400" data-testid="i2c-overrides">
              <div className="mb-0.5">수동 수정 이력</div>
              {row.overrides.map((o) => (
                <div key={o.id}>
                  {new Date(o.createdAt).toLocaleString()} · {o.actor} · 전: {o.before ? (o.before.primaryConceptId ? text(o.before.primaryConceptId) : "없음") : "-"} → 후: {o.after.primaryConceptId ? text(o.after.primaryConceptId) : "개념 없음"}
                  {o.after.secondaryConceptIds.length > 0 && ` + ${o.after.secondaryConceptIds.map(text).join(", ")}`}
                  {o.reason && ` (${o.reason})`}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function Proposal({ name, picks, concepts, onHover, chosen, showDecide, onDecide, decidedId, busy, locked }: { name: string; picks: ModelPicksVM | null; concepts: Record<string, ConceptVM>; onHover: (s: Set<string>) => void; chosen: boolean; showDecide: boolean; onDecide: (id: string | null) => void; decidedId: string | null; busy: boolean; locked: boolean }) {
  const line = (p: { id: string; prob: number; evidence: string[] } | null, role: string) =>
    p && (
      <div className="flex gap-1.5 items-start" onMouseEnter={() => onHover(new Set(p.evidence))} onMouseLeave={() => onHover(new Set())}>
        <span className={`px-1 rounded shrink-0 ${role === "주" ? "bg-orange-500/30 text-orange-200" : "text-gray-500"}`}>{role}</span>
        {role === "주" && showDecide && (
          <button type="button" data-testid={`i2c-decide-${name}`} disabled={decidedId === p.id || busy || locked} onClick={(e) => { e.stopPropagation(); onDecide(p.id); }}
            className="px-1.5 rounded-full bg-red-600 text-white text-[11px] shrink-0 hover:bg-red-500 disabled:opacity-40">결정</button>
        )}
        <span className="flex-1">{concepts[p.id]?.text ?? p.id}</span>
        <span className="text-gray-500 shrink-0">{keyLabel(concepts[p.id]?.orderKey ?? null)} · {p.prob.toFixed(2)} · {p.evidence.join(",")}</span>
      </div>
    );
  return (
    <div className={`rounded border p-1.5 ${chosen ? "border-sky-400/60" : "border-white/10"}`}>
      <div className="text-gray-400 mb-0.5">
        {name} {picks?.modelVersion && <span className="text-gray-600">{picks.modelVersion}</span>} {picks?.error && <span className="text-red-300">실패: {picks.error}</span>} {chosen && <span className="text-sky-300">JEV 채택</span>}
      </div>
      {picks && !picks.error && !picks.primary && <div className="text-gray-400">주 개념 없음(해당 개념 없음)</div>}
      {picks?.primary && line(picks.primary, "주")}
      {picks?.secondary.map((p) => <div key={p.id}>{line(p, "관")}</div>)}
    </div>
  );
}
