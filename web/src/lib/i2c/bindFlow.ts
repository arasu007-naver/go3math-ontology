import { z } from "zod";
import type { ApplySummary } from "./apply.ts";

// Bind 버튼(미리보기 → 확인 → 반영)의 순수 흐름과 API 본문 검증. UI·라우트에서 공유한다.
export const BindBody = z.object({ write: z.boolean() });
export const bindActor = (user: string): string => `i2c-web:${user}`;

export type BindPost = (write: boolean) => Promise<{ ok: true; summary: ApplySummary } | { ok: false; error: string }>;
export type BindOutcome =
  | { kind: "error"; message: string }
  | { kind: "empty"; message: string }
  | { kind: "cancelled" }
  | { kind: "done"; message: string };

export const confirmText = (d: ApplySummary): string =>
  `대상 ${d.targets}건(변경 없음 ${d.unchanged}, 바인딩 없음 ${d.unbound}) · 엣지 추가 ${d.inserted}개 · 비활성화 ${d.deactivated}개. KG(dev)에 반영할까요?`;

export async function runBindFlow(post: BindPost, confirm: (text: string) => boolean): Promise<BindOutcome> {
  const dry = await post(false);
  if (!dry.ok) return { kind: "error", message: dry.error };
  if (dry.summary.targets === 0) return { kind: "empty", message: "반영할 항목이 없습니다." };
  if (!confirm(confirmText(dry.summary))) return { kind: "cancelled" };
  const done = await post(true);
  if (!done.ok) return { kind: "error", message: done.error };
  const s = done.summary;
  return { kind: "done", message: `반영 완료: 대상 ${s.targets}건 / 추가 ${s.inserted} / 비활성화 ${s.deactivated} / applied ${s.applied}` };
}
