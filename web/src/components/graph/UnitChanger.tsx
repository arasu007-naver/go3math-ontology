"use client";

import { useState } from "react";
import { api } from "@/lib/api";
import { buildUnitTree, type UnitLite } from "@/lib/l2o/unitTree";

export function UnitChanger({
  conceptId,
  currentUnitId,
  onChanged,
  className,
}: {
  conceptId: number;
  currentUnitId: string | null;
  onChanged: () => Promise<void>;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const [units, setUnits] = useState<UnitLite[]>([]);
  const [query, setQuery] = useState("");
  const [picked, setPicked] = useState<string | null>(null);
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{ text: string; error?: boolean } | null>(null);

  async function openPanel() {
    setOpen(true);
    setResult(null);
    if (units.length) return;
    try {
      const r = await api("/api/l2o/units");
      const d = await r.json();
      if (!r.ok) throw new Error(d.error ?? "단원 목록을 불러오지 못했습니다.");
      setUnits(d.units);
    } catch (e) {
      setResult({ text: e instanceof Error ? e.message : String(e), error: true });
    }
  }

  async function submit() {
    if (!picked) return;
    setBusy(true);
    setResult(null);
    try {
      const r = await api("/api/graph/concept-unit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ conceptId, unitId: picked, ...(reason.trim() ? { reason: reason.trim() } : {}) }),
      });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(d.error ?? `단원 변경 실패 (${r.status})`);
      setResult({ text: d.edge === "kept" ? "이미 해당 단원이 주단원입니다." : "단원을 변경했습니다." });
      setPicked(null);
      setReason("");
      await onChanged();
    } catch (e) {
      setResult({ text: e instanceof Error ? e.message : String(e), error: true });
    } finally {
      setBusy(false);
    }
  }

  const tree = buildUnitTree(units, query);
  return (
    <div className="space-y-1.5 w-full">
      <div className={`flex justify-end ${className ?? ""}`}>
        <button
          type="button"
          onClick={() => (open ? setOpen(false) : openPanel())}
          className="px-2 py-0.5 rounded border border-white/15 text-[10px] text-gray-300 hover:bg-white/10"
        >
          단원 변경
        </button>
      </div>
      {open && (
        <div className="rounded-lg border border-white/10 bg-black/30 p-2 space-y-1.5">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="단원 경로 검색"
            className="w-full rounded bg-black/40 border border-white/10 px-2 py-1 text-[11px] text-gray-200"
          />
          <div className="max-h-56 overflow-y-auto space-y-1.5">
            {tree.map((sch) =>
              sch.subjects.map((subj) => (
                <div key={subj.key}>
                  <p className="text-[10px] font-bold text-gray-400">
                    {sch.name} · {subj.name}
                  </p>
                  {subj.units.map((u) => (
                    <button
                      key={u.unitId}
                      type="button"
                      onClick={() => setPicked(u.unitId)}
                      className={`block w-full text-left px-2 py-0.5 rounded text-[11px] ${
                        picked === u.unitId ? "bg-orange-500/20 text-orange-200" : "text-gray-300 hover:bg-white/10"
                      }`}
                    >
                      {u.areaName ? `${u.areaName} > ` : ""}
                      {u.unitName}
                      {u.unitId === currentUnitId && <span className="ml-1 text-sky-300">(현재)</span>}
                    </button>
                  ))}
                </div>
              ))
            )}
          </div>
          <input
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            maxLength={500}
            placeholder="사유 (선택)"
            className="w-full rounded bg-black/40 border border-white/10 px-2 py-1 text-[11px] text-gray-200"
          />
          <div className="flex justify-end gap-1.5">
            <button type="button" onClick={() => setOpen(false)} className="px-2 py-0.5 rounded border border-white/15 text-[10px] text-gray-300">
              닫기
            </button>
            <button
              type="button"
              disabled={!picked || busy}
              onClick={submit}
              className="px-2 py-0.5 rounded bg-orange-500/30 border border-orange-500/50 text-[10px] text-orange-100 disabled:opacity-40"
            >
              {busy ? "변경 중…" : "확인"}
            </button>
          </div>
        </div>
      )}
      {result && <p className={`text-[11px] ${result.error ? "text-red-400" : "text-emerald-300"}`}>{result.text}</p>}
    </div>
  );
}

export default UnitChanger;
