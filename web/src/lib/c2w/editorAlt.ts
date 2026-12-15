// 판서·노트 패널의 대체 글: 캔버스의 글상자 글과 수식 그림의 원래 글($ 는 뗀다)을 위에서 아래로 잇는다.
type Obj = { type?: string; text?: string; top?: number; data?: { text?: unknown } };

export function altFromCanvas(json: unknown, label: string): string {
  const objs = ((json as { objects?: Obj[] } | null)?.objects ?? [])
    .map((o) => ({ top: o.top ?? 0, text: o.type === "textbox" ? o.text : o.type === "image" && typeof o.data?.text === "string" ? o.data.text.replace(/\$/g, "") : undefined }))
    .filter((o): o is { top: number; text: string } => !!o.text?.trim());
  const text = objs.sort((a, b) => a.top - b.top).map((o) => o.text.trim().replace(/\s+/g, " ")).join(" / ");
  return `${label}: ${text || "그림"}`;
}
