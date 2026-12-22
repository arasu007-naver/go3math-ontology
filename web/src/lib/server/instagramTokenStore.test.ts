import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";
import type { StoredInstagramToken } from "./instagramOAuth.ts";
import {
  deleteUserInstagramToken,
  loadUserInstagramToken,
  memoryInstagramTokenStore,
  saveUserInstagramToken,
} from "./instagramTokenStore.ts";

beforeEach(() => {
  process.env.SESSION_SECRET = "0123456789abcdef0123456789abcdef";
});

const tok = (accessToken: string): StoredInstagramToken => ({ accessToken, tokenType: "bearer", expiresIn: null, obtainedAt: 1 });

test("save/load/overwrite without plaintext", async () => {
  const s = memoryInstagramTokenStore();
  await saveUserInstagramToken("A", tok("SECRET-1"), s);
  assert.equal(s.rows.size, 1);
  assert.ok(!s.rows.get("A")!.includes("SECRET-1"));
  assert.equal((await loadUserInstagramToken("A", s))?.accessToken, "SECRET-1");
  await saveUserInstagramToken("A", tok("SECRET-2"), s);
  assert.equal(s.rows.size, 1);
  assert.equal((await loadUserInstagramToken("A", s))?.accessToken, "SECRET-2");
});

test("user isolation and delete", async () => {
  const s = memoryInstagramTokenStore();
  await saveUserInstagramToken("A", tok("a"), s);
  await saveUserInstagramToken("B", tok("b"), s);
  await deleteUserInstagramToken("A", s);
  assert.equal(await loadUserInstagramToken("A", s), null);
  assert.equal((await loadUserInstagramToken("B", s))?.accessToken, "b");
});

test("corrupt row yields null", async () => {
  const s = memoryInstagramTokenStore();
  s.rows.set("A", "garbage");
  assert.equal(await loadUserInstagramToken("A", s), null);
});
