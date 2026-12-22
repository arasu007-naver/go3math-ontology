"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import InstagramPublishButton from "@/components/instagram/InstagramPublishButton";
import ViewerEditClient from "@/components/c2w/ViewerEditClient";
import { api } from "@/lib/api";
import { cartoonPageState, pageButtons } from "@/lib/md2cartoon/uiLogic";

type Src = "concept" | "md";
type Entry = {
  id: number; title: string; version: number; panelCount: number; publishedAt: string;
  fileName?: string; rangeTitle?: string; thumbnailKey?: string | null; // md
  conceptTitle?: string; thumbnailAssetId?: number | null; // concept
};
type ListResp = { entries: Entry[]; page: number; total: number; total_pages: number };
type Seg = { key: string; no?: number; assetId?: number | null; alt?: string; width: number; height: number; lines?: string[] };
type Detail = { id: number; title: string; conceptTitle?: string; version: number; episodes: { no: number; segments: Seg[] }[] };

const PAGE_SIZE = 10;
const mdAsset = (id: number, key: string) => `/api/md2cartoon/cartoons/${id}/asset?key=${encodeURIComponent(key)}`;
const btn = (active: boolean) =>
  `min-w-7 rounded-lg border px-2 py-1 text-xs font-semibold ${active ? "border-orange-500 bg-orange-500/20 text-orange-300" : "border-white/10 bg-white/5 text-gray-300 hover:border-white/30"}`;

async function getJson<T>(url: string): Promise<T> {
  const res = await api(url);
  const b = (await res.json().catch(() => null)) as (T & { error?: string }) | null;
  if (!res.ok || !b) throw new Error(b?.error ?? `HTTP ${res.status}`);
  return b;
}

export default function CartoonClient() {
  const router = useRouter();
  const sp = useSearchParams();
  const { src, page, id: idParam, edit } = cartoonPageState({ src: sp.get("src"), page: sp.get("page"), id: sp.get("id"), edit: sp.get("edit") });
  // 목록·상세는 src 를 포함한 키로 구분해, 출처를 바꾼 직후 다른 출처 내용이 보이지 않게 한다
  const [list, setList] = useState<(ListResp & { key: string }) | null>(null);
  const [listErr, setListErr] = useState<string | null>(null);
  const [detail, setDetail] = useState<(Detail & { key: string }) | null>(null);
  const [detailErr, setDetailErr] = useState<string | null>(null);
  const listKey = `${src}:${page}`;

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const url = src === "md" ? `/api/md2cartoon/cartoons?page=${page}&page_size=${PAGE_SIZE}` : `/api/c2w/webtoons?page=${page}&page_size=${PAGE_SIZE}`;
        const b = await getJson<ListResp>(url);
        if (alive) { setList({ ...b, key: listKey }); setListErr(null); }
      } catch (e) {
        if (alive) setListErr(e instanceof Error ? e.message : String(e));
      }
    })();
    return () => { alive = false; setListErr(null); };
  }, [src, page, listKey]);

  const curList = list?.key === listKey ? list : null;
  const selectedId = idParam ?? curList?.entries[0]?.id ?? null;
  const selected = curList?.entries.find((e) => e.id === selectedId) ?? null;

  useEffect(() => {
    if (selectedId == null || edit) return;
    let alive = true;
    (async () => {
      try {
        const url = src === "md" ? `/api/md2cartoon/cartoons/${selectedId}` : `/api/c2w/webtoons/${selectedId}`;
        const b = await getJson<Detail & { conceptId?: number }>(url);
        const did = src === "md" ? b.id : (b.conceptId ?? b.id);
        if (alive) { setDetail({ ...b, id: did, key: `${src}:${selectedId}` }); setDetailErr(null); }
      } catch (e) {
        if (alive) setDetailErr(e instanceof Error ? e.message : String(e));
      }
    })();
    return () => { alive = false; setDetailErr(null); };
  }, [src, selectedId, edit]);

  const go = useCallback((s: Src, p: number, id?: number | null, editing = false) => {
    const q = new URLSearchParams({ src: s, page: String(p) });
    if (id != null) q.set("id", String(id));
    if (editing) q.set("edit", "1");
    router.push(`/cartoon?${q}`);
  }, [router]);

  const totalPages = curList?.total_pages ?? 0;
  const shown = detail?.key === `${src}:${selectedId}` ? detail : null;
  const multi = (shown?.episodes.length ?? 0) > 1;
  const emptyText = src === "concept" ? "게시된 개념 웹툰이 없습니다." : "게시된 카툰이 없습니다. md2cartoon에서 Publish 하세요.";

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3 p-4" data-testid="cart-root">
      <div className="flex shrink-0 gap-1" data-testid="cart-source" role="radiogroup" aria-label="카툰 출처">
        {([["concept", "개념"], ["md", "MD"]] as const).map(([s, label]) => (
          <button key={s} type="button" role="radio" aria-checked={src === s} data-testid={`cart-src-${s}`} onClick={() => { if (src !== s) go(s, 1); }} className={btn(src === s)}>{label}</button>
        ))}
      </div>

      <div className="flex shrink-0 flex-wrap items-center gap-2" data-testid="cart-pagination">
        <span className="text-xs text-gray-300">총 {curList?.total ?? 0}개</span>
        <div className="flex items-center overflow-hidden rounded-lg border-2 border-white/30">
          <button type="button" title="이전 페이지" disabled={page <= 1} onClick={() => go(src, page - 1)} className="border-r border-white/30 p-1.5 text-blue-400 hover:bg-white/10 disabled:opacity-40"><ChevronLeft size={16} /></button>
          <button type="button" title="다음 페이지" disabled={page >= totalPages} onClick={() => go(src, page + 1)} className="p-1.5 text-blue-400 hover:bg-white/10 disabled:opacity-40"><ChevronRight size={16} /></button>
        </div>
        <div className="flex flex-wrap gap-1">
          {pageButtons(page, totalPages).map((n) => (
            <button key={n} type="button" aria-current={n === page ? "page" : undefined} onClick={() => go(src, n)} className={btn(n === page)}>{n}</button>
          ))}
        </div>
        {listErr && <span className="text-xs text-red-300" role="alert">{listErr}</span>}
      </div>

      <div className="grid min-h-0 flex-1 grid-cols-3 gap-3">
        <div className="col-span-1 flex min-h-0 flex-col gap-2 overflow-y-auto" data-testid="cart-list" role="listbox">
          {curList && curList.entries.length === 0 && <p className="p-3 text-sm text-gray-400">{emptyText}</p>}
          {curList?.entries.map((e) => {
            const thumb = src === "md" ? (e.thumbnailKey ? mdAsset(e.id, e.thumbnailKey) : null) : (e.thumbnailAssetId != null ? `/api/c2w/assets/${e.thumbnailAssetId}` : null);
            const sub = src === "md" ? `${e.fileName ?? ""} · ${e.rangeTitle ?? ""}` : (e.conceptTitle && e.conceptTitle !== e.title ? e.conceptTitle : "");
            return (
              <button
                key={e.id}
                type="button"
                data-testid="cart-item"
                role="option"
                aria-selected={e.id === selectedId}
                onClick={() => go(src, page, e.id)}
                className={`flex gap-2 rounded-xl border p-2 text-left ${e.id === selectedId ? "border-orange-500 bg-orange-500/10" : "border-white/10 bg-white/5 hover:border-white/30"}`}
              >
                {thumb ? (
                  // eslint-disable-next-line @next/next/no-img-element -- 로그인 쿠키로 읽는 비공개 이미지
                  <img src={thumb} alt="" className="h-16 w-16 shrink-0 rounded object-cover" />
                ) : (
                  <div className="h-16 w-16 shrink-0 rounded bg-white/10" />
                )}
                <div className="min-w-0 text-xs">
                  <div className="truncate text-sm font-semibold text-gray-100">{e.title}</div>
                  {sub && <div className="truncate text-gray-400">{sub}</div>}
                  <div className="text-gray-500">v{e.version} · {e.panelCount}패널 · {e.publishedAt.slice(0, 10)}</div>
                </div>
              </button>
            );
          })}
        </div>

        <div className="col-span-2 min-h-0 overflow-y-auto rounded-xl border border-white/10" data-testid="cart-view">
          {selectedId == null ? (
            <p className="p-4 text-sm text-gray-400">카툰을 선택하세요.</p>
          ) : edit ? (
            src === "md" ? (
              <ViewerEditClient
                key={`${src}:${selectedId}`}
                conceptId={selectedId}
                conceptTitle={selected?.title ?? shown?.title ?? ""}
                draftBase={`/api/md2cartoon/cartoons/${selectedId}/draft`}
                viewerUrl={`/cartoon?src=${src}&page=${page}&id=${selectedId}`}
                assetSrc={(k) => mdAsset(selectedId, String(k))}
              />
            ) : (
              <ViewerEditClient
                key={`${src}:${selectedId}`}
                conceptId={selectedId}
                conceptTitle={shown?.conceptTitle ?? selected?.conceptTitle ?? selected?.title ?? ""}
                viewerUrl={`/cartoon?src=${src}&page=${page}&id=${selectedId}`}
              />
            )
          ) : (
            <div className="mx-auto max-w-[800px] pb-8">
              <div className="flex items-center justify-between gap-3 px-4 py-3" data-testid="cart-toolbar">
                <div className="min-w-0 truncate text-sm font-semibold text-gray-100" data-testid="cart-title">
                  {shown?.title ?? selected?.title ?? ""} <span className="text-xs font-normal text-gray-400">v{shown?.version ?? selected?.version ?? ""}</span>
                </div>
                <div className="flex gap-2 shrink-0">
                  <button type="button" data-testid="cart-edit-btn" disabled={!shown} onClick={() => go(src, page, selectedId, true)} className="shrink-0 rounded border border-white/20 px-2 py-0.5 text-xs text-gray-200 hover:bg-white/10 disabled:opacity-40">
                    수정
                  </button>
                  <InstagramPublishButton source={src === "concept" ? "c2w" : "md2cartoon"} itemId={selectedId} testId="cart-instagram-btn" label="인스타그램" disabled={!shown} />
                </div>
              </div>
              {detailErr && <p className="px-4 text-sm text-red-300" role="alert">{detailErr}</p>}
              {shown?.episodes.map((ep) => (
                <section key={ep.no}>
                  {multi && <h2 className="px-4 py-2 text-sm font-medium text-gray-300">{ep.no}화</h2>}
                  {ep.segments.map((s, i) => (
                    <figure key={`${ep.no}-${s.key}-${i}`} className="m-0">
                      {src === "md" ? (
                        // eslint-disable-next-line @next/next/no-img-element -- 로그인 쿠키로 읽는 비공개 이미지
                        <img src={mdAsset(shown.id, s.key)} alt={`${ep.no}화 ${s.no ?? i + 1}`} width={s.width} height={s.height} className="block h-auto w-full" />
                      ) : s.assetId ? (
                        // eslint-disable-next-line @next/next/no-img-element -- 로그인 쿠키로 읽는 비공개 이미지
                        <img src={`/api/c2w/assets/${s.assetId}`} alt={s.alt ?? ""} width={s.width} height={s.height} loading="lazy" className="block h-auto w-full" />
                      ) : (
                        <div className="flex items-center justify-center bg-white/5 text-sm text-gray-400" style={{ aspectRatio: `${s.width} / ${s.height}` }}>
                          이미지를 찾을 수 없습니다
                        </div>
                      )}
                      {s.lines && s.lines.length > 0 && <figcaption className="sr-only">{s.lines.join(" ")}</figcaption>}
                    </figure>
                  ))}
                </section>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
