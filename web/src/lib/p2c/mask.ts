// §3 보안: 로그·리포트·DB·에러 메시지에 키를 남기지 않는다. 키 값은 앞 4자 + ****.
export const SECRET_ENV = ["ANTHROPIC_API_KEY", "GEMINI_API_KEY", "JEV_API_KEY", "JEV_KEY", "LEGACY_MARIADB_URL", "MARIADB_DSN", "KG_DATABASE_URL_DEV", "KG_DATABASE_URL_PROD", "DATABASE_URL", "PGPASSWORD"];

const maskValue = (v: string) => `${v.slice(0, 4)}****`;

export function secretValues(env: Record<string, string | undefined> = process.env): string[] {
  return SECRET_ENV.map((k) => env[k]).filter((v): v is string => !!v && v.length >= 8);
}

export function maskSecrets(text: string, secrets: string[] = secretValues()): string {
  let out = text;
  for (const s of secrets) if (out.includes(s)) out = out.split(s).join(maskValue(s));
  return out
    .replace(/(authorization["']?\s*[:=]\s*["']?(?:bearer\s+)?)([^\s"',}]+)/gi, (_, h, v) => h + maskValue(v))
    .replace(/((?:x-api-key|x-goog-api-key)["']?\s*[:=]\s*["']?)([^\s"',}]+)/gi, (_, h, v) => h + maskValue(v))
    .replace(/([?&]key=)([^&\s"']+)/gi, (_, h, v) => h + maskValue(v))
    .replace(/(\/\/[^:/\s]+:)([^@\s]+)(@)/g, (_, a, v, b) => a + maskValue(v) + b); // DSN 비밀번호
}

// JSON 으로 저장할 값(raw_response 등)도 같은 규칙으로 걸러 낸다.
export function maskJson<T>(v: T, secrets: string[] = secretValues()): T {
  if (v == null) return v;
  return JSON.parse(maskSecrets(JSON.stringify(v), secrets)) as T;
}

export type Logger = { info(msg: string): void; debug(msg: string): void; error(msg: string): void };

export function createLogger(write: (line: string) => void = (l) => process.stderr.write(l + "\n"), debug = !!process.env.P2C_DEBUG): Logger {
  const out = (lvl: string, msg: string) => write(`[p2c ${lvl}] ${maskSecrets(msg)}`);
  return { info: (m) => out("info", m), error: (m) => out("error", m), debug: (m) => (debug ? out("debug", m) : undefined) };
}
