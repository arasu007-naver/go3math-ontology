// 이미지 판서용 원고 이미지 받기. 원고의 이미지 주소는 공개 http(s) 주소(또는 data:)다.
// 서버 내부망으로 새지 않게 호스트를 DNS 로 풀어 사설·루프백·링크로컬 주소를 거절하고, 리다이렉트마다 다시 검사한다.
import { lookup as dnsLookup } from "node:dns/promises";
import { isIP } from "node:net";

export type FetchedImage = { bytes: Uint8Array; mime: string } | { error: string };
type Lookup = (host: string) => Promise<{ address: string; family: number }[]>;
export interface FetchImageOpts {
  fetch?: (url: string, init: RequestInit) => Promise<Response>;
  lookup?: Lookup;
  timeoutMs?: number;
  maxBytes?: number;
  maxRedirects?: number;
}

export const BOARD_IMAGE_LIMITS = { timeoutMs: 10_000, maxBytes: 10 * 1024 * 1024, maxRedirects: 3 } as const;

const v4 = (ip: string) => ip.split(".").map(Number);
export function isBlockedAddress(ip: string): boolean {
  const mapped = /^::ffff:(\d+\.\d+\.\d+\.\d+)$/i.exec(ip);
  if (mapped) return isBlockedAddress(mapped[1]);
  if (isIP(ip) === 4) {
    const [a, b] = v4(ip);
    return a === 0 || a === 10 || a === 127 || (a === 169 && b === 254) || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168) || (a === 100 && b >= 64 && b <= 127) || a >= 224;
  }
  if (isIP(ip) === 6) {
    const h = ip.toLowerCase();
    return h === "::" || h === "::1" || /^f[cd]/.test(h) || /^fe[89ab]/.test(h) || /^ff/.test(h);
  }
  return true;
}

const defaultLookup: Lookup = (host) => dnsLookup(host, { all: true, verbatim: true });

async function readCapped(res: Response, max: number): Promise<Uint8Array | null> {
  if (!res.body) return new Uint8Array(await res.arrayBuffer());
  const reader = res.body.getReader();
  const parts: Uint8Array[] = [];
  let n = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    n += value.length;
    if (n > max) {
      await reader.cancel().catch(() => {});
      return null;
    }
    parts.push(value);
  }
  return new Uint8Array(Buffer.concat(parts));
}

export async function fetchBoardImage(src: string, opts: FetchImageOpts = {}): Promise<FetchedImage> {
  const max = opts.maxBytes ?? BOARD_IMAGE_LIMITS.maxBytes;
  const data = /^data:([^;,]+)(;base64)?,([\s\S]*)$/i.exec(src.trim());
  if (data) {
    if (!/^image\//i.test(data[1])) return { error: `not_image:${data[1]}` };
    const bytes = new Uint8Array(data[2] ? Buffer.from(data[3], "base64") : Buffer.from(decodeURIComponent(data[3])));
    return bytes.length > max ? { error: "too_large" } : { bytes, mime: data[1] };
  }
  const doFetch = opts.fetch ?? ((u: string, init: RequestInit) => fetch(u, init));
  const lookup = opts.lookup ?? defaultLookup;
  const timeout = opts.timeoutMs ?? BOARD_IMAGE_LIMITS.timeoutMs;
  let url = src.trim();
  for (let hop = 0; hop <= (opts.maxRedirects ?? BOARD_IMAGE_LIMITS.maxRedirects); hop++) {
    let u: URL;
    try {
      u = new URL(url);
    } catch {
      return { error: "bad_url" };
    }
    if (u.protocol !== "http:" && u.protocol !== "https:") return { error: `scheme:${u.protocol}` };
    const host = u.hostname.replace(/^\[|\]$/g, "");
    try {
      const addrs = isIP(host) ? [{ address: host, family: isIP(host) }] : await lookup(host);
      if (!addrs.length || addrs.some((a) => isBlockedAddress(a.address))) return { error: `blocked_address:${host}` };
    } catch {
      return { error: `dns:${host}` };
    }
    let res: Response;
    try {
      res = await doFetch(u.toString(), { redirect: "manual", signal: AbortSignal.timeout(timeout) });
    } catch (e) {
      return { error: `fetch:${(e as Error).name}` };
    }
    if (res.status >= 300 && res.status < 400) {
      const loc = res.headers.get("location");
      if (!loc) return { error: `http:${res.status}` };
      url = new URL(loc, u).toString();
      continue;
    }
    if (!res.ok) return { error: `http:${res.status}` };
    const mime = (res.headers.get("content-type") ?? "").split(";")[0].trim();
    if (!/^image\//i.test(mime)) return { error: `not_image:${mime || "none"}` };
    if (Number(res.headers.get("content-length") ?? 0) > max) return { error: "too_large" };
    const bytes = await readCapped(res, max);
    return bytes ? { bytes, mime } : { error: "too_large" };
  }
  return { error: "too_many_redirects" };
}
