// 연결된 DB 의 호스트·포트·이름. 쓰기 전에 화면에 알리는 데 쓴다. 사용자와 비밀번호는 넣지 않는다.
/** @param {{ host?: string; port?: number; query: Function }} client pg 의 Client 나 PoolClient */
export async function dbTarget(client) {
  const { rows } = await client.query("SELECT current_database() AS name");
  return `${client.host}:${client.port}/${rows[0].name}`;
}
