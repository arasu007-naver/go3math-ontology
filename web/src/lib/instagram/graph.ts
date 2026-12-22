// Instagram Graph API 클라이언트(fetch 주입). 토큰은 Authorization 헤더로만 보내고 URL·로그·오류에 넣지 않는다.
export type GraphStep = "item" | "carousel" | "status" | "publish";

export class InstagramError extends Error {
  step: GraphStep;
  constructor(step: GraphStep, message: string) {
    super(message);
    this.name = "InstagramError";
    this.step = step;
  }
}

export type PublishInput = { slides: { imageUrl: string; altText: string }[]; caption: string; isAiGenerated: true };
export type PublishResult = { containerId: string; mediaId: string; permalink: string | null };
export interface GraphClient {
  publishCarousel(input: PublishInput): Promise<PublishResult>;
}
type FetchFn = (url: string, init?: { method?: string; headers?: Record<string, string>; body?: string }) => Promise<{ ok: boolean; status: number; json(): Promise<unknown> }>;

export type GraphOpts = { baseUrl: string; userId: string; token: string; fetch: FetchFn; pollMs?: number; maxPolls?: number; sleep?: (ms: number) => Promise<void> };

export function createGraphClient(o: GraphOpts): GraphClient {
  const base = o.baseUrl.replace(/\/+$/, "");
  const pollMs = o.pollMs ?? 2000;
  const maxPolls = o.maxPolls ?? 30;
  const sleep = o.sleep ?? ((ms: number) => new Promise<void>((r) => setTimeout(r, ms)));
  const scrub = (s: string) => (o.token ? s.split(o.token).join("***") : s);

  async function call(step: GraphStep, method: "GET" | "POST", path: string, params?: Record<string, string>): Promise<Record<string, unknown>> {
    const headers: Record<string, string> = { Authorization: `Bearer ${o.token}` };
    let body: string | undefined;
    if (params) {
      headers["Content-Type"] = "application/x-www-form-urlencoded";
      body = new URLSearchParams(params).toString();
    }
    let res;
    try {
      res = await o.fetch(`${base}/${path}`, { method, headers, body });
    } catch (e) {
      throw new InstagramError(step, scrub(`네트워크 오류: ${e instanceof Error ? e.message : String(e)}`).slice(0, 300));
    }
    let json: Record<string, unknown> = {};
    try {
      json = ((await res.json()) ?? {}) as Record<string, unknown>;
    } catch {
      /* 본문 없음 */
    }
    if (!res.ok) {
      const m = (json.error as { message?: string } | undefined)?.message;
      throw new InstagramError(step, scrub(m || `HTTP ${res.status}`).slice(0, 300));
    }
    return json;
  }
  const idOf = (step: GraphStep, j: Record<string, unknown>) => {
    if (typeof j.id !== "string" && typeof j.id !== "number") throw new InstagramError(step, "응답에 id가 없습니다.");
    return String(j.id);
  };

  return {
    async publishCarousel({ slides, caption, isAiGenerated }) {
      const children: string[] = [];
      for (const s of slides) {
        children.push(idOf("item", await call("item", "POST", `${o.userId}/media`, { image_url: s.imageUrl, is_carousel_item: "true", alt_text: s.altText })));
      }
      const containerId = idOf("carousel", await call("carousel", "POST", `${o.userId}/media`, { media_type: "CAROUSEL", children: children.join(","), caption, is_ai_generated: String(isAiGenerated) }));
      let finished = false;
      for (let i = 0; i < maxPolls; i++) {
        const st = String((await call("status", "GET", `${containerId}?fields=status_code`)).status_code ?? "");
        if (st === "FINISHED") { finished = true; break; }
        if (st === "ERROR" || st === "EXPIRED") throw new InstagramError("status", `컨테이너 상태: ${st}`);
        await sleep(pollMs);
      }
      if (!finished) throw new InstagramError("status", "컨테이너 처리 시간이 초과되었습니다.");
      const mediaId = idOf("publish", await call("publish", "POST", `${o.userId}/media_publish`, { creation_id: containerId }));
      let permalink: string | null = null;
      try {
        const p = (await call("publish", "GET", `${mediaId}?fields=permalink`)).permalink;
        permalink = typeof p === "string" ? p : null;
      } catch {
        permalink = null;
      }
      return { containerId, mediaId, permalink };
    },
  };
}

export type MockGraph = GraphClient & { calls: { step: GraphStep; input?: unknown }[] };
export function mockGraphClient(): MockGraph {
  const calls: MockGraph["calls"] = [];
  let n = 0;
  const next = () => `${Date.now().toString(36)}${++n}`;
  return {
    calls,
    async publishCarousel(input) {
      for (const s of input.slides) calls.push({ step: "item", input: s });
      calls.push({ step: "carousel", input: { caption: input.caption } });
      const containerId = `MOCKC${next()}`;
      calls.push({ step: "status" });
      const mediaId = `MOCK${next()}`;
      calls.push({ step: "publish" });
      return { containerId, mediaId, permalink: `https://www.instagram.com/p/${mediaId}/` };
    },
  };
}
