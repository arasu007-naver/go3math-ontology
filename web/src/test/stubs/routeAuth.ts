// 라우트 테스트용 스텁: globalThis.__testSession 으로 세션 유무를 제어한다.
export async function requireSession() {
  const s = (globalThis as { __testSession?: unknown }).__testSession;
  return s ?? Response.json({ error: "로그인이 필요합니다.", reauth: true }, { status: 401 });
}
