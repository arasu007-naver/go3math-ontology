export default function UnitChanger({
  conceptId,
  currentUnitId,
  onChanged,
}: {
  conceptId: number;
  currentUnitId: string | null;
  onChanged: () => Promise<void>;
}) {
  return (
    <button type="button" data-testid="unit-changer" data-concept={conceptId} data-unit={currentUnitId ?? ""} onClick={() => void onChanged()}>
      unit-changer
    </button>
  );
}
