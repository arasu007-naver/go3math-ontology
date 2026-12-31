// 개념·문제 등록/수정 모달의 이미지 태그 생성 및 커서 위치 삽입 순수 헬퍼.

export function formatModalImageTag(url: string): string {
  const safeUrl = String(url ?? "").trim().replace(/"/g, "&quot;");
  return `<img src="${safeUrl}" width=920 >`;
}

export function insertTextAtSelection(
  current: string,
  insertion: string,
  start: number | null | undefined,
  end: number | null | undefined
): { value: string; cursor: number } {
  if (
    typeof start === "number" &&
    typeof end === "number" &&
    Number.isInteger(start) &&
    Number.isInteger(end) &&
    start >= 0 &&
    end >= start &&
    start <= current.length
  ) {
    const clampedEnd = Math.min(end, current.length);
    const value = `${current.slice(0, start)}${insertion}${current.slice(clampedEnd)}`;
    return { value, cursor: start + insertion.length };
  }

  const sep = current.length > 0 && !current.endsWith("\n") ? "\n" : "";
  const value = `${current}${sep}${insertion}`;
  return { value, cursor: value.length };
}
