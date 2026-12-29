"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import MathView from "@/components/MathView";
import { api } from "@/lib/api";
import {
  groupRows, groupUnits, mergeReviews, pairKey, pickUnits, readRun, setRowState, shortPath, voteLabel,
  type CrossRow, type CrossUnit, type RunOutcome,
} from "@/lib/conceptCrossReview";
import { isJevDown } from "@/lib/conceptCrossTrial";
import type { CrossReview } from "@/lib/server/conceptCross";

type Progress = {
  running: boolean;
  total: number;
  done: number;
  current: string;
  pending: number;
  undecided: { name: string; count: number }[];
  failed: { name: string; error: string }[];
  halted: string; // 남은 단원을 두고 스스로 멈춘 까닭
};
type Body = { status: "loading" } | { status: "error"; error: string } | { status: "ready"; html: string; text: string };
type Action = "approve" | "reject" | "undo";

const REVIEWS_URL = "/api/concept-cross/reviews";
// 두 번 누르면 두 번째 클릭이 같은 자리에 새로 생긴 버튼에 닿을 수 있어, 저장 직후 잠깐은 그 줄의 클릭을 받지 않는다
const SETTLE_MS = 500;

const PILL = "px-3 py-1 rounded-full border border-white/10 text-xs font-semibold text-gray-300 cursor-pointer hover:bg-white/10";
const SMALL = "px-2 py-0.5 rounded-full border text-xs font-semibold cursor-pointer aria-disabled:opacity-50 aria-disabled:cursor-default";
const PLAIN = `${SMALL} border-white/10 text-gray-300 hover:bg-white/10`;

// 실패하면 error 에 보여 줄 문구를 담는다. 던지지 않는다.
async function send<T>(url: string, method = "GET", body?: unknown): Promise<{ data: T; error: null } | { data: null; error: string; status?: string }> {
  try {
    const res = await api(url, body === undefined ? { method } : { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    const data = await res.json().catch(() => null);
    return res.ok && data ? { data, error: null } : { data: null, error: data?.error || `요청 실패 (HTTP ${res.status})`, status: data?.status };
  } catch (e) {
    return { data: null, error: `서버에 연결하지 못했습니다: ${(e as Error).message}` };
  }
}

// 단원 하나를 실행한다. 끊기거나 결과가 오지 않으면 실패가 아니라 unknown 이다.
async function runUnit(unitId: string): Promise<RunOutcome> {
  try {
    const res = await api("/api/concept-cross", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ unitId }) });
    return readRun(res.status, await res.text());
  } catch (e) {
    return { kind: "unknown", error: (e as Error).message };
  }
}

// 목록이 바뀌어도 보고 있던 줄이 화면의 같은 자리에 있게 스크롤을 맞춘다. 포커스가 있는 줄이 먼저다.
function keepPlace(root: HTMLElement | null, update: () => void) {
  const scroller = root?.closest("main");
  if (!root || !scroller) return update();
  const view = scroller.getBoundingClientRect();
  const visible = (el: Element) => {
    const r = el.getBoundingClientRect();
    return r.bottom > view.top && r.top < view.bottom;
  };
  const focused = document.activeElement?.closest("[data-cross-row]");
  const anchor = focused && root.contains(focused) && visible(focused) ? focused : [...root.querySelectorAll("[data-cross-row]")].find(visible);
  const top = anchor?.getBoundingClientRect().top ?? 0;
  flushSync(update);
  if (anchor?.isConnected) scroller.scrollTop += anchor.getBoundingClientRect().top - top;
}

function ConceptBody({ id, title, body, onRetry }: { id: string; title: string; body: Body | undefined; onRetry: () => void }) {
  const box = "mt-2 rounded-lg border border-white/10 bg-black/30 p-3 text-xs text-gray-200 leading-relaxed break-words";
  return (
    <div id={id} role="region" aria-label={`${title} 내용`} className={box}>
      {body?.status === "ready" ? (
        body.html.trim() ? (
          <MathView text={body.html} html className="space-y-1 [&_img]:max-w-full [&_img]:bg-white [&_img]:rounded [&_td]:border [&_td]:border-white/20 [&_td]:px-1.5" />
        ) : (
          <MathView text={body.text || "(본문 없음)"} className="whitespace-pre-line" />
        )
      ) : body?.status === "error" ? (
        <span role="alert" className="text-red-400">
          본문을 불러오지 못했습니다. {body.error}{" "}
          <button type="button" onClick={onRetry} aria-label={`다시 시도: ${title} 내용`} className={PLAIN}>
            다시 시도
          </button>
        </span>
      ) : (
        <span className="text-gray-500">불러오는 중…</span>
      )}
    </div>
  );
}

// 단원 간 개념 연결: 과목이나 단원을 골라 실행하고, 대기 중인 선수관계를 한 쌍씩 승인·거절한다.
export default function ConceptCrossPanel() {
  const root = useRef<HTMLDivElement>(null);

  const [units, setUnits] = useState<CrossUnit[]>([]);
  const [unitsError, setUnitsError] = useState("");
  const [target, setTarget] = useState("");
  const [progress, setProgress] = useState<Progress | null>(null);
  const stop = useRef(false);

  const [rows, setRows] = useState<CrossRow[]>([]);
  const [hidden, setHidden] = useState<number | null>(null); // null 이면 아직 목록을 못 받음
  const [listError, setListError] = useState("");
  const loadSeq = useRef(0);

  const [busy, setBusy] = useState<ReadonlySet<string>>(new Set());
  const locked = useRef(new Set<string>()); // 저장 중이거나 막 저장한 줄. 화면을 다시 그리기 전에 온 클릭도 막는다
  const [rowErrors, setRowErrors] = useState<Record<string, string>>({});

  const [open, setOpen] = useState<ReadonlySet<string>>(new Set());
  const [bodies, setBodies] = useState<Record<number, Body>>({});

  const loadUnits = useCallback(async () => {
    const r = await send<{ units: CrossUnit[] }>("/api/concept-cross");
    setUnitsError(r.error ?? "");
    if (r.data) setUnits(r.data.units);
  }, []);

  // 잇달아 부르면 마지막 응답만 쓴다. 먼저 보낸 요청의 목록에는 그 뒤의 결정이 없다.
  const loadReviews = useCallback(async () => {
    const seq = ++loadSeq.current;
    const r = await send<{ reviews: CrossReview[]; hidden: number }>(REVIEWS_URL);
    if (seq !== loadSeq.current) return;
    keepPlace(root.current, () => {
      setListError(r.error ?? "");
      if (!r.data) return;
      const { reviews, hidden: count } = r.data;
      setRows((prev) => mergeReviews(prev, reviews));
      setHidden(count);
    });
  }, []);

  // 화면을 떠나면 다음 단원을 부르지 않는다. run 이 시작할 때 다시 풀므로 Strict Mode 가 정리를 한 번 더 불러도 괜찮다
  useEffect(() => () => void (stop.current = true), []);

  useEffect(() => {
    void (async () => {
      await Promise.all([loadUnits(), loadReviews()]);
    })();
  }, [loadUnits, loadReviews]);

  // 단원을 하나씩 처리한다. 화면을 떠나면 하던 단원까지만 한다.
  const run = async () => {
    const targets = pickUnits(units, target);
    if (!targets.length) return;
    if (!window.confirm(`유료 모델을 부릅니다. 단원 ${targets.length}개, 단원당 약 0.6달러(시험 기준)입니다. 실행할까요?`)) return;
    stop.current = false;
    setRows((prev) => prev.filter((r) => r.state === "pending"));
    setRowErrors({});
    const p: Progress = { running: true, total: targets.length, done: 0, current: "", pending: 0, undecided: [], failed: [], halted: "" };
    for (const u of targets) {
      if (stop.current || p.halted) break;
      const name = shortPath(u.path);
      p.current = name;
      setProgress({ ...p });
      const r = await runUnit(u.unitId);
      void loadReviews(); // 응답만 실패하고 저장은 됐을 수도 있다
      if (r.kind === "unknown") {
        // 서버가 아직 요금을 쓰고 있을 수 있으므로 다음 단원을 시작하지 않는다
        p.halted = `${name}: 연결이 끊겨 결과를 받지 못했습니다(${r.error}). 서버에서 아직 실행 중일 수 있으니, 잠시 뒤 새로 고쳐 승인 대기 목록을 확인한 다음 다시 실행하세요.`;
        continue;
      }
      if (r.kind === "failed" && r.missingKey) {
        p.halted = `모델 키가 없어 멈췄습니다. ${r.error}`;
        continue;
      }
      if (r.kind === "failed") {
        p.failed = [...p.failed, { name, error: r.error }];
      } else {
        const { pending, review, jevNone, undecided } = r.result;
        p.pending += pending;
        if (undecided > 0) p.undecided = [...p.undecided, { name, count: undecided }];
        if (isJevDown({ review: { length: review }, jevNone, undecided })) {
          p.halted = `${name}: JEV 가 한 쌍도 답하지 않아 멈췄습니다. JEV 를 확인한 뒤 이 단원부터 다시 실행하세요.`;
        }
      }
      p.done++;
    }
    setProgress({ ...p, running: false });
  };

  const save = async (row: CrossRow, action: Action) => {
    const key = pairKey(row);
    if (locked.current.has(key)) return;
    locked.current.add(key);
    setBusy((prev) => new Set(prev).add(key));
    setRowErrors((prev) => ({ ...prev, [key]: "" }));

    const pair = { src: row.src, dst: row.dst };
    const r = action === "undo" ? await send(REVIEWS_URL, "DELETE", pair) : await send(REVIEWS_URL, "POST", { ...pair, approve: action === "approve" });

    const gone = action === "undo" && r.error !== null && r.status === "not_found"; // 다른 곳에서 이미 되돌렸다
    if (r.error === null || gone) setTimeout(() => locked.current.delete(key), SETTLE_MS);
    else locked.current.delete(key);
    const el = root.current?.querySelector(`[data-cross-row="${key}"]`);
    const focused = !!el?.contains(document.activeElement);
    keepPlace(root.current, () => {
      setBusy((prev) => new Set([...prev].filter((k) => k !== key)));
      if (r.error !== null) setRowErrors((prev) => ({ ...prev, [key]: r.error }));
      if (gone) setRows((prev) => setRowState(prev, key, "gone"));
      else if (r.error === null) setRows((prev) => setRowState(prev, key, action === "undo" ? "pending" : action === "approve" ? "approved" : "rejected"));
    });
    // 누른 버튼이 사라졌으면 같은 줄의 첫 결정 버튼으로 포커스를 옮긴다
    if (focused && !el?.contains(document.activeElement)) el?.querySelector<HTMLElement>("[data-decide]")?.focus({ preventScroll: true });
    await loadReviews();
  };

  const loadBody = async (id: number) => {
    setBodies((prev) => ({ ...prev, [id]: { status: "loading" } }));
    const r = await send<{ concept?: { statementHtml?: string; statement?: string } }>(`/api/graph/node-detail?id=concept:${id}`);
    const body: Body = r.data
      ? { status: "ready", html: r.data.concept?.statementHtml ?? "", text: r.data.concept?.statement ?? "" }
      : { status: "error", error: r.error };
    setBodies((prev) => ({ ...prev, [id]: body }));
  };

  // place 는 펼친 자리(같은 개념이 여러 줄에 나온다), id 는 본문을 받을 개념
  const toggle = (place: string, id: number) => {
    const next = new Set(open);
    if (!next.delete(place)) {
      next.add(place);
      if (!bodies[id] || bodies[id].status === "error") void loadBody(id);
    }
    setOpen(next);
  };
  const toggleButton = (place: string, id: number, title: string) => {
    const shown = open.has(place);
    const text = shown ? "내용 접기" : "내용 보기";
    return (
      <button type="button" onClick={() => toggle(place, id)} aria-expanded={shown} aria-controls={shown ? place : undefined} aria-label={`${text}: ${title}`} className={PLAIN}>
        {text}
      </button>
    );
  };
  const conceptBody = (place: string, id: number, title: string) =>
    open.has(place) && <ConceptBody id={place} title={title} body={bodies[id]} onRetry={() => void loadBody(id)} />;

  const decideButton = (row: CrossRow, action: Action, text: string, color: string) => (
    <button
      key={action}
      type="button"
      data-decide
      onClick={() => void save(row, action)}
      // disabled 로 두면 저장하는 동안 포커스를 잃는다. 중복 저장은 save 가 막는다
      aria-disabled={busy.has(pairKey(row))}
      aria-label={`${text}: 먼저 ${row.srcTitle}, 나중 ${row.dstTitle}`}
      className={`${SMALL} ${color}`}
    >
      {text}
    </button>
  );

  const renderRow = (row: CrossRow) => {
    const key = pairKey(row);
    const place = `cross-${row.src}-${row.dst}`;
    const decided = row.state === "approved" || row.state === "rejected";
    return (
      <li key={key} data-cross-row={key} aria-busy={busy.has(key)} className="rounded-xl border border-white/10 bg-black/20 px-3 py-2">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <div className="min-w-0">
            <div>
              <b className="text-sky-300">먼저</b> · <span className="font-semibold text-gray-200">{row.srcTitle}</span>{" "}
              <span className="text-xs text-gray-500">({shortPath(row.srcPath)})</span>
            </div>
            <div className="text-xs text-gray-400">
              → <b className="text-orange-400">나중</b> · {row.dstTitle}
            </div>
          </div>
          <div className="ml-auto flex flex-wrap items-center gap-2">
            <span className={`text-xs ${row.gemini && row.claude ? "text-emerald-400" : "text-amber-400"}`}>{voteLabel(row)}</span>
            {toggleButton(place, row.src, row.srcTitle)}
            {decided ? (
              <>
                <span role="status" className={`text-xs font-semibold ${row.state === "approved" ? "text-emerald-400" : "text-red-400"}`}>
                  {row.state === "approved" ? "승인함" : "거절함"}
                </span>
                {decideButton(row, "undo", "되돌리기", "border-white/10 text-gray-300 hover:bg-white/10")}
              </>
            ) : (
              <>
                {decideButton(row, "approve", "승인", "border-emerald-500/40 text-emerald-300 hover:bg-emerald-500/20")}
                {decideButton(row, "reject", "거절", "border-red-500/40 text-red-300 hover:bg-red-500/20")}
              </>
            )}
          </div>
        </div>
        {row.state === "gone" && (
          <p className="mt-1 text-xs text-gray-500">대기 목록에서 빠진 쌍입니다. 다른 관계로 이미 이어졌거나, 다른 곳에서 정했거나, 다시 실행해 없어졌습니다.</p>
        )}
        {rowErrors[key] && (
          <p role="alert" className="mt-1 text-xs text-red-400">
            {rowErrors[key]}
          </p>
        )}
        {conceptBody(place, row.src, row.srcTitle)}
      </li>
    );
  };

  const undecided = progress?.undecided.reduce((n, u) => n + u.count, 0) ?? 0;
  return (
    // Enter 를 누르고 있으면 승인과 되돌리기가 번갈아 눌리므로 반복 입력은 버린다
    <div ref={root} onKeyDown={(e) => e.repeat && e.key === "Enter" && e.preventDefault()}>
      <div className="flex flex-wrap items-center gap-3 mt-3">
        <span className="w-12 font-semibold text-gray-300">연결</span>
        <select
          aria-label="실행할 과목이나 단원"
          value={target}
          onChange={(e) => setTarget(e.target.value)}
          disabled={progress?.running}
          className="px-3 py-1 rounded-full border border-white/10 bg-[#0b0f19] text-xs text-gray-300 disabled:opacity-50"
        >
          <option value="">과목·단원 선택</option>
          {groupUnits(units).map((g) => (
            <optgroup key={g.id} label={g.name}>
              <option value={g.id}>{g.name} 전체</option>
              {g.units.map((u) => (
                <option key={u.unitId} value={u.unitId}>
                  {u.name}
                </option>
              ))}
            </optgroup>
          ))}
        </select>
        <button
          type="button"
          onClick={progress?.running ? () => (stop.current = true) : run}
          disabled={!progress?.running && !target}
          className={`${PILL} disabled:opacity-50 disabled:cursor-default`}
        >
          {progress?.running ? "중지" : "단원 간 개념 연결"}
        </button>
        {progress && (
          <span role="status" className="text-xs text-gray-400">
            {progress.done}/{progress.total} 단원{progress.running && progress.current ? ` · ${progress.current}` : ""} — 승인 대기 {progress.pending}
            {undecided > 0 && <span className="font-semibold text-amber-400">, 미정 {undecided}</span>}
            {progress.failed.length > 0 && <span className="text-red-400"> · 실패 {progress.failed.length}단원</span>}
            {!progress.running && <span className="text-gray-500"> · {progress.halted || progress.done < progress.total ? "중지됨" : "완료"}</span>}
          </span>
        )}
        {unitsError && (
          <span role="alert" className="text-xs text-red-400">
            단원 목록을 불러오지 못했습니다. {unitsError}{" "}
            <button type="button" onClick={() => void loadUnits()} aria-label="다시 시도: 단원 목록" className={PLAIN}>
              다시 시도
            </button>
          </span>
        )}
      </div>

      {progress?.halted && (
        <p role="alert" className="mt-2 rounded-xl border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-xs font-semibold text-amber-300">
          {progress.halted}
        </p>
      )}
      {progress && progress.undecided.length > 0 && (
        <div role="alert" className="mt-2 rounded-xl border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-xs text-amber-300">
          <p className="font-semibold">미정이 있는 단원입니다. JEV 장애로 대기 목록이 비었을 수 있으니 나중에 다시 실행하세요.</p>
          <ul>
            {progress.undecided.map((u) => (
              <li key={u.name}>
                {u.name}: 미정 {u.count}
              </li>
            ))}
          </ul>
        </div>
      )}
      {progress && progress.failed.length > 0 && (
        <ul role="alert" className="mt-2 text-xs text-red-400">
          {progress.failed.map((f) => (
            <li key={f.name}>
              {f.name}: {f.error}
            </li>
          ))}
        </ul>
      )}

      <div className="mt-4 text-xs text-gray-400">
        {hidden !== null ? (
          <>
            <h2 className="text-sm font-semibold text-gray-300">
              승인 대기 {rows.filter((r) => r.state === "pending").length}
              {hidden > 0 && ` (다른 후보로 이어져 가림 ${hidden})`}
            </h2>
            {rows.length > 0 && <p>‘먼저’ 개념을 모르면 ‘나중’ 개념을 이해하거나 대표 풀이를 해낼 수 없을 때 승인합니다.</p>}
          </>
        ) : (
          !listError && "승인 대기 목록을 불러오는 중…"
        )}
        {listError && (
          <p role="alert" className="text-red-400">
            승인 대기 목록을 불러오지 못했습니다. {listError}{" "}
            <button type="button" onClick={() => void loadReviews()} aria-label="다시 시도: 승인 대기 목록" className={PLAIN}>
              다시 시도
            </button>
          </p>
        )}
      </div>
      {groupRows(rows).map((g) => (
        <section key={g.dst} aria-label={`나중 ${g.dstTitle}`} className="mt-4">
          <div className="flex flex-wrap items-center gap-2">
            <h3>
              <b className="text-orange-400">나중</b> · <span className="font-semibold text-gray-200">{g.dstTitle}</span>{" "}
              <span className="text-xs text-gray-500">({shortPath(g.dstPath)})</span>
            </h3>
            {toggleButton(`cross-dst-${g.dst}`, g.dst, g.dstTitle)}
          </div>
          {conceptBody(`cross-dst-${g.dst}`, g.dst, g.dstTitle)}
          <ul className="mt-2 ml-4 space-y-2">{g.rows.map(renderRow)}</ul>
        </section>
      ))}
    </div>
  );
}
