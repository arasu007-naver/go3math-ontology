"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import InstagramPublishButton from "@/components/instagram/InstagramPublishButton";
import ViewerEditClient from "@/components/c2w/ViewerEditClient";
import { api } from "@/lib/api";
import { cartoonViewsState, pageButtons } from "@/lib/md2cartoon/uiLogic";

type Entry = { id: number; title: string; fileName: string; rangeTitle: string; version: number; panelCount: number; thumbnailKey: string | null; publishedAt: string };
type ListResp = { entries: Entry[]; page: number; total: number; total_pages: number };
type Detail = { id: number; title: string; version: number; panelCount: number; episodes: { no: number; segments: { no: number; key: string; width: number; height: number }[] }[] };

const PAGE_SIZE = 10;
const assetUrl = (id: number, key: string) => `/api/md2cartoon/cartoons/${id}/asset?key=${encodeURIComponent(key)}`;
const btn = (active: boolean) =>
  `min-w-7 rounded-lg border px-2 py-1 text-xs font-semibold ${active ? "border-orange-500 bg-orange-500/20 text-orange-300" : "border-white/10 bg-white/5 text-gray-300 hover:border-white/30"}`;

export default function CartoonViewsClient() {
  const router = useRouter();
  const sp = useSearchParams();
  const { page, id: idParam, edit } = cartoonViewsState({ page: sp.get("page"), id: sp.get("id"), edit: sp.get("edit") });
  const [list, setList] = useState<ListResp | null>(null);
  const [listErr, setListErr] = useState<string | null>(null);
  const [detail, setDetail] = useState<Detail | null>(null);
  const [detailErr, setDetailErr] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const res = await api(`/api/md2cartoon/cartoons?page=${page}&page_size=${PAGE_SIZE}`);
        const b = (await res.json().catch(() => null)) as (ListResp & { error?: string }) | null;
        if (!res.ok || !b) throw new Error(b?.error ?? `HTTP ${res.status}`);
        if (alive) { setList(b); setListErr(null); }
      } catch (e) {
        if (alive) setListErr(e instanceof Error ? e.message : String(e));
      }
    })();
    return () => { alive = false; };
  }, [page]);

  const selectedId = idParam ?? list?.entries[0]?.id ?? null;
  const selected = list?.entries.find((e) => e.id === selectedId) ?? null;

  useEffect(() => {
    if (selectedId == null || edit) return;
    let alive = true;
    (async () => {
      try {
        const res = await api(`/api/md2cartoon/cartoons/${selectedId}`);
        const b = (await res.json().catch(() => null)) as (Detail & { error?: string }) | null;
        if (!res.ok || !b) throw new Error(b?.error ?? `HTTP ${res.status}`);
        if (alive) { setDetail(b); setDetailErr(null); }
      } catch (e) {
        if (alive) setDetailErr(e instanceof Error ? e.message : String(e));
      }
    })();
    return () => { alive = false; };
  }, [selectedId, edit]);

  const go = useCallback((p: number, id?: number | null, editing = false) => {
    const q = new URLSearchParams({ page: String(p) });
    if (id != null) q.set("id", String(id));
    if (editing) q.set("edit", "1");
    router.push(`/cartoon-views?${q}`);
  }, [router]);

  const totalPages = list?.total_pages ?? 0;
  const shown = detail?.id === selectedId ? detail : null; // 선택을 바꾼 직후 이전 카툰을 보이지 않게
  const multi = (shown?.episodes.length ?? 0) > 1;

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3 p-4" data-testid="cv-root">
      <div className="flex shrink-0 flex-wrap items-center gap-2" data-testid="cv-pagination">
        <span className="text-xs text-gray-300">총 {list?.total ?? 0}개</span>
        <div className="flex items-center overflow-hidden rounded-lg border-2 border-white/30">
          <button type="button" title="이전 페이지" disabled={page <= 1} onClick={() => go(page - 1)} className="border-r border-white/30 p-1.5 text-blue-400 hover:bg-white/10 disabled:opacity-40"><ChevronLeft size={16} /></button>
          <button type="button" title="다음 페이지" disabled={page >= totalPages} onClick={() => go(page + 1)} className="p-1.5 text-blue-400 hover:bg-white/10 disabled:opacity-40"><ChevronRight size={16} /></button>
        </div>
        <div className="flex flex-wrap gap-1">
          {pageButtons(page, totalPages).map((n) => (
            <button key={n} type="button" aria-current={n === page ? "page" : undefined} onClick={() => go(n)} className={btn(n === page)}>{n}</button>
          ))}
        </div>
        {listErr && <span className="text-xs text-red-300" role="alert">{listErr}</span>}
      </div>

      <div className="grid min-h-0 flex-1 grid-cols-3 gap-3">
        <div className="col-span-1 flex min-h-0 flex-col gap-2 overflow-y-auto" data-testid="cv-list" role="listbox">
          {list && list.entries.length === 0 && <p className="p-3 text-sm text-gray-400">게시된 카툰이 없습니다. md2cartoon에서 Publish 하세요.</p>}
          {list?.entries.map((e) => (
            <button
              key={e.id}
              type="button"
              data-testid="cv-item"
              role="option"
              aria-selected={e.id === selectedId}
              onClick={() => go(page, e.id)}
              className={`flex gap-2 rounded-xl border p-2 text-left ${e.id === selectedId ? "border-orange-500 bg-orange-500/10" : "border-white/10 bg-white/5 hover:border-white/30"}`}
            >
              {e.thumbnailKey ? (
                // eslint-disable-next-line @next/next/no-img-element -- 로그인 쿠키로 읽는 비공개 이미지
                <img src={assetUrl(e.id, e.thumbnailKey)} alt="" className="h-16 w-16 shrink-0 rounded object-cover" />
              ) : (
                <div className="h-16 w-16 shrink-0 rounded bg-white/10" />
              )}
              <div className="min-w-0 text-xs">
                <div className="truncate text-sm font-semibold text-gray-100">{e.title}</div>
                <div className="truncate text-gray-400">{e.fileName} · {e.rangeTitle}</div>
                <div className="text-gray-500">v{e.version} · {e.panelCount}패널 · {e.publishedAt.slice(0, 10)}</div>
              </div>
            </button>
          ))}
        </div>

        <div className="col-span-2 min-h-0 overflow-y-auto rounded-xl border border-white/10" data-testid="cv-view">
          {selectedId == null ? (
            <p className="p-4 text-sm text-gray-400">카툰을 선택하세요.</p>
          ) : edit ? (
            <ViewerEditClient
              key={selectedId}
              conceptId={selectedId}
              conceptTitle={selected?.title ?? shown?.title ?? ""}
              draftBase={`/api/md2cartoon/cartoons/${selectedId}/draft`}
              viewerUrl={`/cartoon-views?page=${page}&id=${selectedId}`}
              assetSrc={(k) => assetUrl(selectedId, String(k))}
            />
          ) : (
            <div className="mx-auto max-w-[800px] pb-8">
              <div className="flex items-center justify-between gap-3 px-4 py-3" data-testid="cv-toolbar">
                <div className="min-w-0 truncate text-sm font-semibold text-gray-100">
                  {shown?.title ?? selected?.title ?? ""} <span className="text-xs font-normal text-gray-400">v{shown?.version ?? selected?.version ?? ""}</span>
                </div>
                <div className="flex gap-2 shrink-0">
                  <button type="button" data-testid="cv-edit-btn" disabled={!shown} onClick={() => go(page, selectedId, true)} className="shrink-0 rounded border border-white/20 px-2 py-0.5 text-xs text-gray-200 hover:bg-white/10 disabled:opacity-40">
                    수정
                  </button>
                  <InstagramPublishButton source="md2cartoon" itemId={selectedId} testId="cv-instagram-btn" disabled={!shown} />
                </div>
              </div>
              {detailErr && <p className="px-4 text-sm text-red-300" role="alert">{detailErr}</p>}
              {shown?.episodes.map((ep) => (
                <section key={ep.no}>
                  {multi && <h2 className="px-4 py-2 text-sm font-medium text-gray-300">{ep.no}화</h2>}
                  {ep.segments.map((s) => (
                    // eslint-disable-next-line @next/next/no-img-element -- 로그인 쿠키로 읽는 비공개 이미지
                    <img key={`${ep.no}-${s.no}`} src={assetUrl(shown.id, s.key)} alt={`${ep.no}화 ${s.no}`} width={s.width} height={s.height} className="block h-auto w-full" />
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
