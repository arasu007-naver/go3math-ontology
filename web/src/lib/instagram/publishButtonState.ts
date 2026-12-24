// InstagramPublishButton 의 활성·문구 판단(순수 함수)
export type ButtonInput = { configured: boolean; hasToken?: boolean; notConfiguredReason: string | null };

export const isReady = (st: ButtonInput | null | undefined): boolean => !!st && (st.configured || !!st.hasToken);

export function buttonState(o: { st: ButtonInput | null; disabled?: boolean; publishing: boolean; done: boolean }): { disabled: boolean; title: string | undefined } {
  const ready = isReady(o.st);
  const title = o.st && !ready ? (o.st.notConfiguredReason ?? undefined) : o.done ? "이 버전은 이미 게시했습니다" : undefined;
  return { disabled: !!o.disabled || !o.st || !ready || o.publishing || o.done, title };
}

export const notConfiguredText = (st: ButtonInput): string | null => (st.configured ? null : (st.notConfiguredReason ?? "지금은 게시할 수 없습니다."));

// 저장 토큰의 존재만 본다(만료·계정 수 무관). 토큰 값은 싣지 않는다
export const withHasToken = <T extends object>(state: T, login: unknown | null): T & { hasToken: boolean } => ({ ...state, hasToken: login !== null });
