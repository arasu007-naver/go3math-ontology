import mysql from "mysql2/promise";
import pg from "pg";

// 접속(§3): .env 에서만 읽는다. dev 가 기본, prod 는 KG_DATABASE_URL_PROD 가 있어야 한다.
export type Env = "dev" | "prod";

export function kgConnection(env: Env): pg.PoolConfig {
  if (env === "prod") {
    const url = process.env.KG_DATABASE_URL_PROD;
    if (!url) throw new Error("KG_DATABASE_URL_PROD 가 설정되지 않았습니다.");
    return { connectionString: url };
  }
  const url = process.env.KG_DATABASE_URL_DEV || process.env.DATABASE_URL;
  return url ? { connectionString: url } : {}; // PG* 환경변수
}

const kgPools = new Map<Env, pg.Pool>();
export function kgPool(env: Env = "dev"): pg.Pool {
  let p = kgPools.get(env);
  if (!p) kgPools.set(env, (p = new pg.Pool({ ...kgConnection(env), max: 6 })));
  return p;
}

// 기출문제 원본 MariaDB: 읽기 전용. 연결마다 세션을 READ ONLY 로 연다.
let legacy: mysql.Pool | null = null;
export function legacyPool(): mysql.Pool {
  if (legacy) return legacy;
  const uri = process.env.LEGACY_MARIADB_URL || process.env.MARIADB_DSN;
  if (!uri) throw new Error("LEGACY_MARIADB_URL(또는 MARIADB_DSN) 이 설정되지 않았습니다.");
  legacy = mysql.createPool({ uri, connectionLimit: 4, dateStrings: true });
  legacy.pool.on("connection", (conn) => conn.query("SET SESSION TRANSACTION READ ONLY"));
  return legacy;
}

export async function closeAll(): Promise<void> {
  await Promise.all([...kgPools.values()].map((p) => p.end()));
  kgPools.clear();
  if (legacy) await legacy.end();
  legacy = null;
}
