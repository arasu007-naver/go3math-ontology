import {
  openInstagramToken,
  sealInstagramToken,
  type StoredInstagramToken,
} from "./instagramOAuth.ts";

export type InstagramTokenStore = {
  save(userId: string, sealed: string, metaUserId: string | null): Promise<void>;
  load(userId: string): Promise<string | null>;
  remove(userId: string): Promise<void>;
};

// node 테스트에서 "@/" 별칭을 풀지 못하므로 DB 모듈은 쓸 때 불러온다.
const kgPool = async (kind: "dev") => (await import("@/lib/p2c/server/db")).kgPool(kind);

const DDL = `
CREATE TABLE IF NOT EXISTS kg.instagram_user_tokens (
  user_id      TEXT PRIMARY KEY,
  sealed       TEXT NOT NULL,
  meta_user_id TEXT,
  updated_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);
`;
let ready: Promise<void> | null = null;
const ensure = () =>
  (ready ??= kgPool("dev").then((p) => p.query(DDL))
    .then(() => undefined)
    .catch((e) => {
      ready = null;
      throw e;
    }));

export function pgInstagramTokenStore(): InstagramTokenStore {
  return {
    async save(userId, sealed, metaUserId) {
      await ensure();
      await (await kgPool("dev")).query(
        `INSERT INTO kg.instagram_user_tokens (user_id, sealed, meta_user_id, updated_at)
         VALUES ($1, $2, $3, now())
         ON CONFLICT (user_id) DO UPDATE SET sealed = EXCLUDED.sealed, meta_user_id = EXCLUDED.meta_user_id, updated_at = now()`,
        [userId, sealed, metaUserId],
      );
    },
    async load(userId) {
      await ensure();
      const r = await (await kgPool("dev")).query(`SELECT sealed FROM kg.instagram_user_tokens WHERE user_id = $1`, [userId]);
      return r.rows[0] ? String(r.rows[0].sealed) : null;
    },
    async remove(userId) {
      await ensure();
      await (await kgPool("dev")).query(`DELETE FROM kg.instagram_user_tokens WHERE user_id = $1`, [userId]);
    },
  };
}

export function memoryInstagramTokenStore(): InstagramTokenStore & { rows: Map<string, string> } {
  const rows = new Map<string, string>();
  return {
    rows,
    async save(userId, sealed) {
      rows.set(userId, sealed);
    },
    async load(userId) {
      return rows.get(userId) ?? null;
    },
    async remove(userId) {
      rows.delete(userId);
    },
  };
}

let defaultStore: InstagramTokenStore | null = null;
const storeOf = (store?: InstagramTokenStore) => store ?? (defaultStore ??= pgInstagramTokenStore());

export async function saveUserInstagramToken(
  userId: string,
  token: StoredInstagramToken,
  store?: InstagramTokenStore,
): Promise<void> {
  await storeOf(store).save(userId, sealInstagramToken(token), token.metaUser?.id ?? null);
}

export async function loadUserInstagramToken(
  userId: string,
  store?: InstagramTokenStore,
): Promise<StoredInstagramToken | null> {
  const sealed = await storeOf(store).load(userId);
  return openInstagramToken(sealed ?? undefined);
}

export async function deleteUserInstagramToken(userId: string, store?: InstagramTokenStore): Promise<void> {
  await storeOf(store).remove(userId);
}
