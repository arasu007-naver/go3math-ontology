"use client";

import { useEffect, useState } from "react";
import { AlertCircle, Loader2 } from "lucide-react";
import MathView from "@/components/MathView";
import { KIND_LABEL, PRESET_LABEL, WEEKDAYS, formatDate, formatUnits } from "@/components/planner/plannerFormat";
import { api } from "@/lib/api";
import type { ChapterConceptsResponse, OntologyConceptDTO, OntologySubjectDTO, OntologyTreeResponse } from "@/lib/mathOntology";
import {
  DEFAULT_WEEKDAY_LIMITS,
  MAX_DAILY_UNITS,
  PLANNER_SUBJECT_IDS,
  defaultPlanOptions,
  isCommonMathUnitId,
  isPlannerUnitId,
  limitsError,
  presetOf,
  presetOptions,
  type ContentPreset,
  type ItemKind,
  type PlanOptions,
  type PlannerPreview,
  type PlannerState,
  type Shortage,
} from "@/lib/planner/plan";

const FIELD =
  "w-full rounded-lg border border-white/10 bg-[#0b0f19] px-2.5 py-1.5 text-xs text-white focus:border-orange-500 focus:outline-none";
const LIMIT_FIELD =
  "w-full rounded-lg border border-white/10 bg-[#0b0f19] px-1 py-1.5 text-center text-xs text-white focus:border-orange-500 focus:outline-none";
const STAGE_LABEL: Record<Shortage["stage"], string> = {
  chapterProblems: "단원문제",
  exam3: "기출 2·3점",
  exam4: "기출 4점",
};

type NumberOption = "examplesPerConcept" | "chapterProblems" | "exam3" | "exam4";

export default function PlannerCreateForm({
  today,
  initialUnitId,
  onCreated,
  onCancel,
}: {
  today: string;
  initialUnitId: string | null;
  onCreated: (state: PlannerState, planId: number) => void;
  onCancel: (() => void) | null;
}) {
  const [subjects, setSubjects] = useState<OntologySubjectDTO[] | null>(null);
  const [treeError, setTreeError] = useState<string | null>(null);
  const [unitId, setUnitId] = useState(initialUnitId ?? "");
  const [startDate, setStartDate] = useState(today);
  const [options, setOptions] = useState<PlanOptions>(() => defaultPlanOptions(initialUnitId ?? ""));
  const [limits, setLimits] = useState<number[]>([...DEFAULT_WEEKDAY_LIMITS]);
  const [concepts, setConcepts] = useState<{ unitId: string; list: OntologyConceptDTO[] | null } | null>(null);
  const [preview, setPreview] = useState<{ key: string; data: PlannerPreview | null; error: string | null } | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    api("/api/math-ontology/tree")
      .then(async (res) => {
        const data = (await res.json()) as OntologyTreeResponse & { error?: string };
        if (cancelled) return;
        if (!res.ok) throw new Error(data.error);
        const all = data.tracks.flatMap((t) => t.subjects);
        const list = PLANNER_SUBJECT_IDS.flatMap((id) => all.filter((s) => s.id === id))
          .map((s) => ({ ...s, chapters: s.chapters.filter((c) => isPlannerUnitId(c.unitId)) }))
          .filter((s) => s.chapters.length > 0);
        setSubjects(list);
        const first = list[0]?.chapters[0]?.unitId;
        if (!initialUnitId && first) {
          setUnitId(first);
          setOptions(defaultPlanOptions(first));
        }
      })
      .catch(() => {
        if (!cancelled) setTreeError("단원 목록을 불러오지 못했습니다.");
      });
    return () => {
      cancelled = true;
    };
  }, [initialUnitId]);

  const byConcept = options.conceptIds !== null;
  useEffect(() => {
    if (!byConcept || !unitId) return;
    let cancelled = false;
    api(`/api/math-ontology/chapter-concepts?unitId=${encodeURIComponent(unitId)}&track=high`)
      .then(async (res) => {
        if (!res.ok) throw new Error();
        const data = (await res.json()) as ChapterConceptsResponse;
        if (!cancelled) setConcepts({ unitId, list: data.concepts });
      })
      .catch(() => {
        if (!cancelled) setConcepts({ unitId, list: null });
      });
    return () => {
      cancelled = true;
    };
  }, [byConcept, unitId]);

  const limitProblem = limitsError(limits);
  const noConcept = options.conceptIds?.length === 0;
  const body = unitId && startDate && !limitProblem && !noConcept ? JSON.stringify({ unitId, startDate, options, weekdayLimits: limits }) : null;

  useEffect(() => {
    if (!body) return;
    let cancelled = false;
    const timer = setTimeout(async () => {
      try {
        const res = await api("/api/planner/preview", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body,
        });
        const data = (await res.json()) as PlannerPreview & { error?: string };
        if (cancelled) return;
        setPreview(
          res.ok
            ? { key: body, data, error: null }
            : { key: body, data: null, error: data.error ?? "미리보기를 만들지 못했습니다." }
        );
      } catch {
        if (!cancelled) setPreview({ key: body, data: null, error: "미리보기를 만드는 중 네트워크 오류가 발생했습니다." });
      }
    }, 300);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [body]);

  const ready = body !== null && preview?.key === body;
  const shown = noConcept ? null : (preview?.data ?? null);
  const preset = presetOf(unitId, options);
  const isCommon = isCommonMathUnitId(unitId);

  const changeUnit = (next: string) => {
    // 공통수학과 수능 과목은 기본 개수가 달라 과목 종류가 바뀔 때만 기본값으로 돌린다
    if (isCommonMathUnitId(next) !== isCommon) {
      setOptions({
        ...options,
        ...presetOptions(next, preset === "custom" ? "all" : preset),
        conceptIds: byConcept ? [] : null,
      });
    } else if (byConcept) setOptions({ ...options, conceptIds: [] });
    setUnitId(next);
  };

  const save = async () => {
    if (!body || saving) return;
    setSaving(true);
    setSaveError(null);
    try {
      const res = await api("/api/planner/plans", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body,
      });
      const data = (await res.json()) as { planId: number; state: PlannerState; error?: string };
      if (res.ok) {
        onCreated(data.state, data.planId);
        return;
      }
      setSaveError(data.error ?? "플래너를 저장하지 못했습니다.");
    } catch {
      setSaveError("플래너를 저장하는 중 네트워크 오류가 발생했습니다.");
    }
    setSaving(false);
  };

  const numberField = (key: NumberOption, label: string, max: number) => (
    <label className="block space-y-1">
      <span className="text-[11px] text-gray-400">{label}</span>
      <input
        type="number"
        min={0}
        max={max}
        value={options[key]}
        data-testid={`planner-option-${key}`}
        onChange={(e) =>
          setOptions({ ...options, [key]: Math.min(max, Math.max(0, Math.trunc(Number(e.target.value) || 0))) })
        }
        className={FIELD}
      />
    </label>
  );

  const toggleConcept = (id: number) => {
    const ids = options.conceptIds ?? [];
    setOptions({ ...options, conceptIds: ids.includes(id) ? ids.filter((n) => n !== id) : [...ids, id] });
  };

  const choice = (label: string, on: boolean, testId: string, onClick: () => void) => (
    <button
      key={testId}
      type="button"
      aria-pressed={on}
      data-testid={testId}
      onClick={onClick}
      className={`rounded-full border px-3 py-1 text-xs font-semibold ${
        on ? "border-orange-500 bg-orange-500/20 text-orange-300" : "border-white/10 text-gray-400 hover:text-white"
      }`}
    >
      {label}
    </button>
  );

  const conceptList = concepts?.unitId === unitId ? concepts.list : undefined;

  return (
    <section
      data-testid="planner-create"
      className="glass rounded-2xl border border-white/10 bg-[#121824]/70 p-4 sm:p-5 grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,22rem)]"
    >
      <div className="space-y-4">
        <h2 className="text-sm font-bold text-white">단원 플래너 만들기</h2>
        {treeError && <p className="text-xs text-rose-300">{treeError}</p>}
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block space-y-1">
            <span className="text-[11px] text-gray-400">단원</span>
            <select
              value={unitId}
              data-testid="planner-unit"
              disabled={!subjects}
              onChange={(e) => changeUnit(e.target.value)}
              className={FIELD}
            >
              {!subjects && <option value={unitId}>단원 목록을 불러오는 중…</option>}
              {subjects?.map((s) => (
                <optgroup key={s.id} label={s.name}>
                  {s.chapters.map((c) => (
                    <option key={c.unitId} value={c.unitId}>
                      {c.name}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
          </label>
          <label className="block space-y-1">
            <span className="text-[11px] text-gray-400">시작일</span>
            <input
              type="date"
              value={startDate}
              min={today}
              data-testid="planner-start"
              onChange={(e) => setStartDate(e.target.value)}
              className={`${FIELD} [color-scheme:dark]`}
            />
          </label>
        </div>

        <div role="group" aria-label="범위" className="flex flex-wrap items-center gap-2">
          <span className="w-8 text-[11px] text-gray-400">범위</span>
          {choice("단원 전체", !byConcept, "planner-scope-unit", () => setOptions({ ...options, conceptIds: null }))}
          {choice("개념 고르기", byConcept, "planner-scope-concept", () =>
            setOptions({ ...options, conceptIds: options.conceptIds ?? [] })
          )}
        </div>
        {byConcept && (
          <div className="max-h-52 overflow-y-auto rounded-xl border border-white/10 bg-black/25 p-3" data-testid="planner-concepts">
            {conceptList === undefined && <p className="text-xs text-gray-400">개념을 불러오는 중입니다…</p>}
            {conceptList === null && <p className="text-xs text-rose-300">개념 목록을 불러오지 못했습니다.</p>}
            {conceptList?.length === 0 && <p className="text-xs text-gray-400">이 단원에 등록된 개념이 없습니다.</p>}
            <ul className="grid gap-1.5 sm:grid-cols-2">
              {conceptList?.map((c) => (
                <li key={c.id}>
                  <label className="flex items-start gap-2 text-xs text-gray-200">
                    <input
                      type="checkbox"
                      checked={options.conceptIds?.includes(c.id) ?? false}
                      onChange={() => toggleConcept(c.id)}
                      className="mt-0.5 accent-orange-500"
                    />
                    <MathView text={c.title} inline />
                  </label>
                </li>
              ))}
            </ul>
          </div>
        )}
        <div role="group" aria-label="내용" className="flex flex-wrap items-center gap-2">
          <span className="w-8 text-[11px] text-gray-400">내용</span>
          {(Object.keys(PRESET_LABEL) as ContentPreset[]).map((p) =>
            choice(PRESET_LABEL[p], preset === p, `planner-preset-${p}`, () =>
              setOptions({ ...options, ...presetOptions(unitId, p) })
            )
          )}
          {preset === "custom" && <span className="text-[11px] text-gray-400">직접 고른 구성</span>}
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {numberField("examplesPerConcept", "개념당 예시·유제", 10)}
          {numberField("chapterProblems", "단원문제", 100)}
          {!isCommon && numberField("exam3", "기출 2·3점", 100)}
          {!isCommon && numberField("exam4", "기출 4점", 100)}
        </div>
        {byConcept && (
          <p className="text-[11px] text-gray-400">단원문제와 기출은 고른 개념에 연결된 것만 넣습니다.</p>
        )}
        <label className="flex items-center gap-2 text-xs text-gray-300">
          <input
            type="checkbox"
            checked={options.includeProofs}
            onChange={(e) => setOptions({ ...options, includeProofs: e.target.checked })}
            className="accent-orange-500"
          />
          증명문제도 넣기(문제당 3유닛)
        </label>

        <fieldset className="space-y-1.5">
          <legend className="text-[11px] text-gray-400">
            요일별 하루 한도(유닛). 쉬는 날은 0, 최대 {MAX_DAILY_UNITS}
          </legend>
          <div className="grid grid-cols-4 gap-2 sm:grid-cols-7">
            {[1, 2, 3, 4, 5, 6, 0].map((day) => (
              <label key={day} className="block space-y-1 text-center text-xs text-gray-300">
                <span>{WEEKDAYS[day]}</span>
                <input
                  type="number"
                  min={0}
                  max={MAX_DAILY_UNITS}
                  value={limits[day]}
                  data-testid={`planner-limit-${day}`}
                  onChange={(e) => setLimits(limits.map((n, i) => (i === day ? Math.trunc(Number(e.target.value) || 0) : n)))}
                  className={LIMIT_FIELD}
                />
              </label>
            ))}
          </div>
          {limitProblem && <p className="text-xs text-rose-300">{limitProblem}</p>}
        </fieldset>
      </div>

      <div className="rounded-xl border border-white/10 bg-black/25 p-4 space-y-3 flex flex-col" data-testid="planner-preview">
        <h3 className="flex items-center gap-2 text-xs font-bold text-gray-200">
          미리보기 {body && !ready && <Loader2 className="w-3.5 h-3.5 animate-spin text-gray-400" />}
        </h3>
        {ready && preview?.error && <p className="text-xs text-rose-300">{preview.error}</p>}
        {noConcept && <p className="text-xs text-gray-400">개념을 하나 이상 골라 주세요.</p>}
        {shown && (
          <div className={`space-y-3 text-xs text-gray-300 ${ready ? "" : "opacity-50"}`}>
            {shown.totalUnits === 0 ? (
              <p className="text-amber-200">고른 범위에 넣을 개념이나 문제가 아직 등록되어 있지 않습니다.</p>
            ) : (
              <>
                <p className="text-sm font-bold text-white">
                  {formatUnits(shown.totalUnits)}, 공부하는 날 {shown.days.length}일
                </p>
                <p>{shown.endDate && `${formatDate(shown.endDate)}에 끝납니다.`}</p>
                <p>
                  {(Object.keys(KIND_LABEL) as ItemKind[])
                    .filter((k) => shown.counts[k] > 0)
                    .map((k) => `${KIND_LABEL[k]} ${shown.counts[k]}개`)
                    .join(", ")}
                </p>
                <ul className="max-h-40 overflow-y-auto space-y-1">
                  {shown.days.map((d) => (
                    <li key={d.date} className="flex justify-between gap-3">
                      <span>{formatDate(d.date)}</span>
                      <span className="text-gray-400">{formatUnits(d.units)}</span>
                    </li>
                  ))}
                </ul>
              </>
            )}
            {shown.totalUnits > 0 && shown.shortages.map((s) => (
              <p key={s.stage} className="flex gap-1.5 text-amber-200">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                {STAGE_LABEL[s.stage]}: {s.wanted}개 중 {s.found}개만 등록되어 있습니다.
              </p>
            ))}
          </div>
        )}
        {saveError && <p className="text-xs text-rose-300">{saveError}</p>}
        <div className="flex gap-2 mt-auto pt-1">
          <button
            type="button"
            data-testid="planner-save"
            disabled={!ready || !shown || shown.totalUnits === 0 || saving}
            onClick={save}
            className="flex-1 rounded-lg bg-orange-500 px-3 py-2 text-xs font-bold text-white hover:bg-orange-400 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {saving ? "저장하는 중…" : "이대로 저장"}
          </button>
          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              className="rounded-lg border border-white/10 px-3 py-2 text-xs text-gray-300 hover:bg-white/10"
            >
              닫기
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
