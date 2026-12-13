import { createLogger as p2cLogger, maskJson as p2cMaskJson, maskSecrets as p2cMaskSecrets, SECRET_ENV as P2C_SECRET_ENV, type Logger } from "../p2c/mask.ts";

// §3 보안: p2c mask.ts 를 재사용하고, c2w 가 더 쓰는 키(이미지 공급자·객체 저장소)를 더한다.
export const SECRET_ENV = [...P2C_SECRET_ENV, "OPENAI_API_KEY", "S3_ACCESS_KEY_ID", "S3_SECRET_ACCESS_KEY", "SESSION_SECRET"];
export type { Logger };

export function secretValues(env: Record<string, string | undefined> = process.env): string[] {
  return SECRET_ENV.map((k) => env[k]).filter((v): v is string => !!v && v.length >= 8);
}
export const maskSecrets = (text: string, secrets: string[] = secretValues()) => p2cMaskSecrets(text, secrets);
export const maskJson = <T,>(v: T, secrets: string[] = secretValues()) => p2cMaskJson(v, secrets);

export function createLogger(write: (line: string) => void = (l) => process.stderr.write(l + "\n"), debug = !!process.env.C2W_DEBUG): Logger {
  const base = p2cLogger((l) => write(maskSecrets(l.replace(/^\[p2c /, "[c2w "))), debug);
  return base;
}
