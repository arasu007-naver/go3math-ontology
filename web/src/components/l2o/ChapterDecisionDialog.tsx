"use client";

import { useEffect, useMemo, useState } from "react";
import { api } from "@/lib/api";
import type { RowVM } from "@/lib/l2o/types";
import { curriculumSubjects, type UnitLite } from "@/lib/l2o/unitTree";

type BindResult = { legacyIds: number[]; groupId: number | null; ok: boolean; splitFrom?: number; error?: string };

// 체크한 개념들을 한 단원에 연결 (specs/chapter-decision-dialog.md):
// 상단 2022 과목 버튼 → 그 과목 단원 toggle chip(하나만) → '확인' 시 POST /api/l2o/bind
export default function ChapterDecisionDialog({
  legacyIds,
  rows,
  onClose,
  onDone,
}: {
  legacyIds: number[];
  rows: RowVM[];
  onClose: () => void;
  onDone: (msg: string, okIds: number[], allOk: boolean) => void;
}) {
  const [units, setUnits] = useState<UnitLite[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [subjectKey, setSubjectKey] = useState<string | null>(null);
  const [unitId, setUnitId] = useState<string | null>(null);
  const [reason, setReason] = useState("");
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState<BindResult[]>([]);

  useEffect(() => {
    let alive = true;
    api("/api/l2o/units")
      .then(async (r) => {
        const d = await r.json();
        if (!r.ok) throw new Error(d.error ?? `HTTP ${r.status}`);
        if (alive) setUnits(d.units);
      })
      .catch((e) => alive && setError(e instanceof Error ? e.message : String(e)));
    return () => {
      alive = false;
    };
  }, []);

  const subjects = useMemo(() => (units ? curriculumSubjects(units) : []), [units]);
  const subject = subjects.find((s) => s.key === subjectKey) ?? null;
  const chosenPath = units?.find((u) => u.unitId === unitId)?.path ?? null;

  // 요약: 이 쪽에 보이는 행 기준으로 떼어 낼 개념·단원이 바뀌는 개념 수
  const summary = useMemo(() => {
    const ids = new Set(legacyIds);
    const picked = rows.filter((r) => ids.has(r.legacy.id));
    const perGroup = new Map<number, number>();
    for (const r of picked) if (r.group) perGroup.set(r.group.id, (perGroup.get(r.group.id) ?? 0) + 1);
    let split = 0;
    let changed = 0;
    let fresh = 0;
    for (const r of picked) {
      if (!r.group) fresh++;
      if (r.group && (perGroup.get(r.group.id) ?? 0) < r.group.memberCount) split++;
      const cur = r.result?.finalUnitId;
      if (unitId && cur && cur !== unitId) changed++;
    }
    return { split, changed, fresh };
  }, [legacyIds, rows, unitId]);

  const confirm = async () => {
    if (!unitId || saving) return;
    setSaving(true);
    setError(null);
    setFailed([]);
    try {
      const r = await api("/api/l2o/bind", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ legacyIds, unitId, reason: reason || undefined }),
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error ?? `HTTP ${r.status}`);
      const results: BindResult[] = d.results;
      const okIds = results.filter((x) => x.ok).flatMap((x) => x.legacyIds);
      const bad = results.filter((x) => !x.ok);
      onDone(
        bad.length
          ? `${okIds.length}개 개념을 ${chosenPath}에 연결했습니다 · 실패 ${bad.flatMap((x) => x.legacyIds).length}개`
          : `${okIds.length}개 개념을 ${chosenPath}에 연결했습니다`,
        okIds,
        bad.length === 0
      );
      setFailed(bad);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] bg-black/60 flex items-center justify-center p-4" onClick={onClose}>
      <div className="glass bg-[#0f1420] rounded-2xl w-full max-w-4xl max-h-[88vh] flex flex-col p-5 gap-3" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between shrink-0">
          <h3 className="text-sm font-bold">
            단원에 연결 <span className="text-gray-400 font-normal">· 개념 {legacyIds.length}개</span>
          </h3>
          <button onClick={onClose} className="text-xs text-gray-400 hover:text-white">
            닫기
          </button>
        </div>

        {error && <p className="text-[11px] text-red-300 shrink-0">{error}</p>}
        {!units && !error && <p className="text-[11px] text-gray-400">불러오는 중…</p>}

        {units && (
          <>
            {/* 2022 개정 과목 */}
            <div className="flex flex-wrap gap-1.5 shrink-0">
              {subjects.map((s) => (
                <button
                  key={s.key}
                  onClick={() => setSubjectKey(s.key)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold border ${
                    s.key === subjectKey ? "border-sky-400 bg-sky-500/20 text-sky-200" : "border-white/10 text-gray-300 hover:bg-white/10"
                  }`}
                >
                  {s.name}
                </button>
              ))}
            </div>

            {/* 선택한 과목의 단원 chip (하나만 선택) */}
            <div className="flex-1 min-h-24 overflow-y-auto rounded-lg border border-white/10 bg-black/20 px-3 py-2">
              {!subject && <p className="text-[11px] text-gray-500">과목을 고르세요.</p>}
              {subject?.areas.map((a) => (
                <div key={a.name ?? "_"} className="mb-2 last:mb-0">
                  {a.name && <p className="text-[10px] text-gray-500 mb-1">{a.name}</p>}
                  <div className="flex flex-wrap gap-1.5">
                    {a.units.map((u) => (
                      <button
                        key={u.unitId}
                        aria-pressed={u.unitId === unitId}
                        onClick={() => setUnitId(u.unitId === unitId ? null : u.unitId)}
                        title={u.unitId}
                        className={`px-2.5 py-1 rounded-full text-[11px] border ${
                          u.unitId === unitId ? "border-sky-400 bg-sky-500 text-white" : "border-white/15 text-gray-200 hover:bg-white/10"
                        }`}
                      >
                        {u.unitName}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <p className="text-[11px] text-gray-300 shrink-0">
              선택한 단원: <b className="text-sky-200">{chosenPath ?? "없음"}</b>
            </p>
            <p className="text-[11px] text-gray-400 shrink-0">
              개념 {legacyIds.length}개 · 묶음에서 떼어 냄 {summary.split}개 · 단원이 바뀜 {summary.changed}개{summary.fresh ? ` · 새 그룹 ${summary.fresh}개` : ""}
            </p>
            <input
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              maxLength={500}
              placeholder="연결 사유 (선택)"
              className="shrink-0 rounded border border-white/10 bg-black/30 px-2.5 py-1.5 text-xs text-gray-100 outline-none focus:border-orange-400"
            />

            {failed.length > 0 && (
              <div className="shrink-0 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-[11px] text-red-200">
                {failed.map((f) => (
                  <p key={f.legacyIds.join(",")}>
                    {f.legacyIds.map((id) => `#${id}`).join(", ")}: {f.error}
                  </p>
                ))}
              </div>
            )}

            <div className="flex justify-end gap-2 shrink-0">
              <button onClick={onClose} className="px-3 py-1.5 rounded-lg text-xs text-gray-300 hover:bg-white/10">
                취소
              </button>
              <button
                onClick={confirm}
                disabled={!unitId || saving}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-orange-500 text-white hover:bg-orange-400 disabled:opacity-40"
              >
                {saving ? "연결 중…" : "확인"}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
