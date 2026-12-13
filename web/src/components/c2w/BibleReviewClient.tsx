"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Check } from "lucide-react";
import { api } from "@/lib/api";
import type { Bible } from "@/lib/c2w/bible";

// 캐릭터 바이블 검토(concept2webtoon.md §8). 버전마다 캐릭터 설명과 참조 시트(정면·측면·3/4·전신·표정), 배경 참조를 보여 주고
// 사람이 승인한다. 승인된 최신 버전만 렌더(CLI)가 참조 이미지로 쓴다. 시트를 다시 그리려면 CLI 의 --regen 으로 새 버전을 만든다.

type Sheet = { assetId: number; key: string; kind: string; characterId: string | null; view: string; width: number | null; height: number | null; bytes: number };
type Version = { version: number; approvedBy: string | null; approvedAt: string | null; bible: Bible; expected: { key: string; kind: string; aspect: string }[]; sheets: Sheet[] };
type Last = { jobRunId: string; version: number | null; generated: number; reused: number; failed: { key: string; error: string }[]; needsReview: { key: string; error: string }[]; costUsd: number; refused: string | null; error: string | null; finishedAt: string };
type GenPlan = { allowed: boolean; reason: string | null; mode: string; sheets: number; estimateUsd: number; imageProvider: string | null; resumeVersion: number | null; running: boolean };
const VIEW_LABEL: Record<string, string> = { front: "정면", side: "측면", three_quarter: "3/4", full_body: "전신", expressions: "표정", classroom: "교실", blackboard: "칠판", desk: "책상", outdoor: "야외" };
const errOf = async (res: Response) => ((await res.json().catch(() => null)) as { error?: string } | null)?.error ?? `HTTP ${res.status}`;

function SheetCard({ k, sheet }: { k: string; sheet: Sheet | undefined }) {
  const view = k.split(":")[1];
  return (
    <figure className="bg-gray-900 rounded border border-white/10 p-1 w-44 shrink-0" data-testid="bible-sheet">
      {sheet ? (
        // eslint-disable-next-line @next/next/no-img-element -- 비공개 버킷 이미지를 API 로 프록시, 최적화 불필요
        <img src={`/api/c2w/assets/${sheet.assetId}`} alt={`${k} 참조 시트`} className="w-full h-40 object-contain bg-white rounded" />
      ) : (
        <div className="w-full h-40 grid place-items-center text-xs text-rose-300 bg-rose-500/10 rounded">시트 없음</div>
      )}
      <figcaption className="text-[10px] text-gray-400 mt-1 flex justify-between">
        <span>{VIEW_LABEL[view] ?? view}</span>
        {sheet?.width ? <span>{sheet.width}×{sheet.height}</span> : null}
      </figcaption>
    </figure>
  );
}

export default function BibleReviewClient() {
  const [versions, setVersions] = useState<Version[]>([]);
  const [selected, setSelected] = useState<number | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [plan, setPlan] = useState<GenPlan | null>(null);
  const [running, setRunning] = useState(false);
  const [last, setLast] = useState<Last | null>(null);
  const latestRef = useRef<number | null>(null);
  const wasRunning = useRef(false);

  const loadPlan = useCallback(async () => {
    const res = await api("/api/c2w/bible/generate");
    if (res.ok) setPlan((await res.json()) as GenPlan);
  }, []);
  const load = useCallback(async () => {
    const res = await api("/api/c2w/bible");
    if (!res.ok) return setMsg(await errOf(res));
    const j = (await res.json()) as { versions: Version[]; generate?: { running: boolean; last: Last | null } };
    const v = j.versions;
    setVersions(v);
    setRunning(!!j.generate?.running);
    setLast(j.generate?.last ?? null);
    const newest = v[0]?.version ?? null;
    const prev = latestRef.current;
    latestRef.current = newest;
    setSelected((cur) => (cur == null || (cur === prev && newest !== prev) ? newest : cur));
  }, []);
  useEffect(() => {
    void load(); // eslint-disable-line react-hooks/set-state-in-effect -- 처음 열 때 서버에서 읽는다
    void loadPlan();
  }, [load, loadPlan]);
  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => void load(), 5000);
    return () => clearInterval(t);
  }, [running, load]);
  useEffect(() => {
    if (wasRunning.current && !running) void loadPlan();
    wasRunning.current = running;
  }, [running, loadPlan]);

  const generate = async () => {
    if (!plan) return;
    const provider = plan.imageProvider ?? "이미지 모델";
    if (!window.confirm(`캐릭터 참조 시트 최대 ${plan.sheets}장을 ${provider} 로 그립니다.\n예상 비용 최대 약 $${plan.estimateUsd.toFixed(2)}(재사용 시트는 0, 글자 재생성 별도). 시작할까요?`)) return;
    setBusy(true);
    const res = await api("/api/c2w/bible/generate", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ confirmedUsd: plan.estimateUsd }) });
    setBusy(false);
    setMsg(res.ok ? ((await res.json()) as { message: string }).message : await errOf(res));
    await Promise.all([load(), loadPlan()]);
  };

  const cur = versions.find((v) => v.version === selected) ?? null;
  const approvedLatest = versions.find((v) => v.approvedBy)?.version ?? null;
  const missing = cur ? cur.expected.filter((e) => !cur.sheets.some((s) => s.key === e.key)).map((e) => e.key) : [];

  const approve = async () => {
    if (!cur || !window.confirm(`캐릭터 바이블 v${cur.version} 을 승인할까요? 이후 렌더는 이 시트를 참조로 씁니다.`)) return;
    setBusy(true);
    const res = await api("/api/c2w/bible", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ version: cur.version, decision: "approve" }) });
    setBusy(false);
    setMsg(res.ok ? `v${cur.version} 을 승인했습니다.` : await errOf(res));
    await load();
  };

  return (
    <div className="flex h-[calc(100vh-56px)] text-gray-200">
      <aside className="w-56 shrink-0 border-r border-white/10 overflow-y-auto">
        <a href="/concept2webtoon" className="block px-3 py-2 text-xs text-sky-300 border-b border-white/10">← 개념 웹툰 검토</a>
        <div className="p-3 space-y-2 border-b border-white/10" data-testid="bible-generate">
          <button
            type="button"
            onClick={generate}
            disabled={!plan?.allowed || busy || running}
            title={plan?.reason ?? undefined}
            className="w-full text-xs px-3 py-1 rounded bg-sky-600 hover:bg-sky-500 disabled:opacity-40"
            data-testid="bible-generate-btn"
          >
            {plan?.resumeVersion ? `v${plan.resumeVersion} 이어서 생성` : "시트 생성"}
          </button>
          {plan?.reason && <p className="text-[11px] text-amber-300" data-testid="bible-generate-reason">{plan.reason}</p>}
          {running && <p className="text-[11px] text-gray-300" data-testid="bible-generate-running">시트 생성 중…</p>}
          {last && (
            <div className="text-[11px] text-gray-300 space-y-1" data-testid="bible-generate-last">
              <p>v{last.version}: 생성 {last.generated}, 재사용 {last.reused}, 실패 {last.failed.length}, 비용 ${last.costUsd}</p>
              {last.refused && <p className="text-rose-300">{last.refused}</p>}
              {last.error && <p className="text-rose-300">{last.error}</p>}
              {[...last.failed, ...last.needsReview].map((f) => (
                <p key={f.key} className="text-gray-400">{f.key}: {f.error}</p>
              ))}
            </div>
          )}
        </div>
        {versions.length === 0 && (
          <p className="p-3 text-xs text-gray-500">
            바이블이 없습니다. 위의 &apos;시트 생성&apos; 으로 만들거나 CLI(<code className="text-gray-300">npm run c2w -- bible --call-models --write</code>)를 쓰세요.
          </p>
        )}
        <ul data-testid="bible-versions">
          {versions.map((v) => (
            <li key={v.version}>
              <button onClick={() => setSelected(v.version)} className={`w-full text-left px-3 py-2 border-b border-white/5 hover:bg-white/5 ${selected === v.version ? "bg-orange-500/10" : ""}`}>
                <div className="text-xs font-semibold">v{v.version}</div>
                <div className="text-[10px] text-gray-400">
                  {v.approvedBy ? `승인 ${v.approvedBy}` : "승인 대기"}
                  {v.version === approvedLatest ? " · 렌더에 사용" : ""}
                </div>
                <div className="text-[10px] text-gray-500">시트 {v.sheets.length}/{v.expected.length}</div>
              </button>
            </li>
          ))}
        </ul>
      </aside>
      <main className="flex-1 overflow-y-auto p-4 space-y-6">
        {msg && <div className="text-xs text-amber-300">{msg}</div>}
        {cur && (
          <>
            <header className="flex items-center gap-3">
              <h1 className="text-lg font-semibold">캐릭터 바이블 v{cur.version}</h1>
              {cur.approvedBy ? (
                <span className="text-xs text-emerald-300">
                  승인됨 · {cur.approvedBy} · {cur.approvedAt?.slice(0, 16).replace("T", " ")}
                </span>
              ) : (
                <button
                  onClick={approve}
                  disabled={busy || missing.length > 0}
                  title={missing.length ? `시트 없음: ${missing.join(", ")}` : "이 버전을 승인"}
                  className="flex items-center gap-1 text-xs px-3 py-1 rounded bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40"
                  data-testid="bible-approve"
                >
                  <Check size={14} /> 승인
                </button>
              )}
              {!cur.approvedBy && missing.length > 0 && <span className="text-xs text-rose-300">시트 {missing.length}장 없음 — CLI 로 채운 뒤 승인</span>}
            </header>
            <p className="text-xs text-gray-400">
              확인: 같은 인물이 모든 시트에서 같은 얼굴·옷·소품인지, 소품의 좌우(어느 손)가 설명과 같은지, 그림 안에 글자가 없는지. 고칠 시트는{" "}
              <code className="text-gray-300">--regen 키</code> 로 새 버전을 만든다.
            </p>
            {cur.bible.characters.map((c) => (
              <section key={c.id} className="space-y-2">
                <h2 className="text-sm font-semibold">
                  {c.name} <span className="text-gray-500 font-mono text-xs">{c.id}</span> · {c.role} · {c.age}
                </h2>
                <dl className="grid grid-cols-[5rem_1fr] gap-x-2 text-xs text-gray-300">
                  <dt className="text-gray-500">머리</dt><dd>{c.hair}</dd>
                  <dt className="text-gray-500">옷</dt><dd>{c.outfit}</dd>
                  <dt className="text-gray-500">소품</dt><dd>{c.props.join(" · ")}</dd>
                  <dt className="text-gray-500">성격·말투</dt><dd>{c.personality} {c.speech}</dd>
                  <dt className="text-gray-500">금지</dt><dd>{c.forbidden.join(" · ")}</dd>
                </dl>
                <div className="flex gap-2 overflow-x-auto pb-1">
                  {cur.expected.filter((e) => e.key.startsWith(`${c.id}:`)).map((e) => (
                    <SheetCard key={e.key} k={e.key} sheet={cur.sheets.find((s) => s.key === e.key)} />
                  ))}
                </div>
              </section>
            ))}
            <section className="space-y-2">
              <h2 className="text-sm font-semibold">화풍·배경</h2>
              <p className="text-xs text-gray-300">{cur.bible.style.line}. {cur.bible.style.coloring}. 팔레트: {cur.bible.style.palette.join(", ")}</p>
              <div className="flex gap-2 overflow-x-auto pb-1">
                {cur.expected.filter((e) => e.key.startsWith("bg:")).map((e) => (
                  <SheetCard key={e.key} k={e.key} sheet={cur.sheets.find((s) => s.key === e.key)} />
                ))}
              </div>
            </section>
          </>
        )}
      </main>
    </div>
  );
}
