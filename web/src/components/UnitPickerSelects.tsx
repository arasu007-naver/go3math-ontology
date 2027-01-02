"use client";

import type { OntologyTrackDTO } from "@/lib/mathOntology";

// 과정 → 과목 → 단원 select 세 개 (UnitFormModal·ConceptFormModal 공용). :extra 단원은 숨긴다.
interface Props {
  tracks: OntologyTrackDTO[];
  trackId: string;
  subjectId: string;
  unitId: string;
  disabled?: boolean;
  /** 예: "concept-form" → concept-form-track / -subject / -unit */
  testIdPrefix: string;
  onTrack: (trackId: string) => void;
  onSubject: (subjectId: string) => void;
  onUnit: (unitId: string) => void;
}

const LABEL = "block text-[11px] font-semibold text-gray-300";
const FIELD = "w-full rounded-lg border border-white/10 bg-black/30 p-2 text-xs text-gray-100 disabled:opacity-60";

export default function UnitPickerSelects({
  tracks,
  trackId,
  subjectId,
  unitId,
  disabled,
  testIdPrefix,
  onTrack,
  onSubject,
  onUnit,
}: Props) {
  const subjects = tracks.find((t) => t.id === trackId)?.subjects ?? [];
  const chapters = (subjects.find((s) => s.id === subjectId)?.chapters ?? []).filter(
    (c) => !c.isExtra && !c.unitId.endsWith(":extra")
  );
  return (
    <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
      <div className="space-y-2">
        <label htmlFor={`${testIdPrefix}-track`} className={LABEL}>
          과정
        </label>
        <select
          id={`${testIdPrefix}-track`}
          data-testid={`${testIdPrefix}-track`}
          value={trackId}
          disabled={disabled}
          onChange={(e) => onTrack(e.target.value)}
          className={FIELD}
        >
          <option value="" disabled>
            과정 선택
          </option>
          {tracks.map((t) => (
            <option key={t.id} value={t.id}>
              {t.name}
            </option>
          ))}
        </select>
      </div>
      <div className="space-y-2">
        <label htmlFor={`${testIdPrefix}-subject`} className={LABEL}>
          과목
        </label>
        <select
          id={`${testIdPrefix}-subject`}
          data-testid={`${testIdPrefix}-subject`}
          value={subjectId}
          disabled={disabled || !trackId}
          onChange={(e) => onSubject(e.target.value)}
          className={FIELD}
        >
          <option value="" disabled>
            과목 선택
          </option>
          {subjects.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </select>
      </div>
      <div className="space-y-2">
        <label htmlFor={`${testIdPrefix}-unit`} className={LABEL}>
          단원
        </label>
        <select
          id={`${testIdPrefix}-unit`}
          data-testid={`${testIdPrefix}-unit`}
          value={unitId}
          disabled={disabled || !subjectId}
          onChange={(e) => onUnit(e.target.value)}
          className={FIELD}
        >
          <option value="" disabled>
            단원 선택
          </option>
          {chapters.map((c) => (
            <option key={c.unitId} value={c.unitId}>
              {c.grade != null ? `[중${c.grade}] ` : ""}
              {c.name}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
