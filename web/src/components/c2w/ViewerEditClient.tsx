"use client";

// 뷰어 편집 모드: 웹툰 제목, 맨 앞·패널마다 판서/노트 추가, 패널 편집, 패널 삭제. 모든 편집은 초안에 모이고 "게시"를 눌러야 새 버전이 된다.
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import BoardNoteModal, { type BoardNoteResult } from "@/components/c2w/editor/BoardNoteModal";
import PanelEditModal, { type PanelEditResult, type RenderReq, type RenderRes } from "@/components/c2w/editor/PanelEditModal";
import type { BoardTextImage } from "@/components/c2w/editor/useBoardTexts";
import { api } from "@/lib/api";
import { EDIT_LIMITS } from "@/lib/c2w/editLimits";
import type { DraftPanel } from "@/lib/c2w/editDraft";
import type { DraftView as C2wDraftView } from "@/lib/server/c2wEditService";

// md 카툰은 그림을 저장 키(string)로, c2w 는 자산 id(number)로 가리킨다
type Ref = number | string | null;
type DraftView = Omit<C2wDraftView, "images"> & { images: Record<string, { image: Ref; raw: Ref; base: Ref }> };

type Modal = { kind: "board" | "note"; afterId: string | null } | { kind: "edit"; id: string } | { kind: "redraw"; id: string } | null;

const SOURCE_LABEL: Record<DraftPanel["source"], string | null> = { published: null, board: "판서", note: "노트", edited: "편집됨" };
const rowBtn = "rounded border border-white/15 px-2 py-0.5 text-xs text-gray-200 hover:bg-white/10 disabled:opacity-40";

type Props = {
  conceptId: number;
  conceptTitle: string;
  draftBase?: string; // 기본 /api/c2w/webtoons/{id}/draft
  viewerUrl?: string; // 기본 /concept2webtoon/view/{id}
  assetSrc?: (ref: number | string) => string; // 기본 /api/c2w/assets/{ref}
};
const defaultAssetSrc = (ref: number | string) => `/api/c2w/assets/${ref}`;

export default function ViewerEditClient({ conceptId, conceptTitle, draftBase, viewerUrl: viewerUrlProp, assetSrc = defaultAssetSrc }: Props) {
  const router = useRouter();
  const base = draftBase ?? `/api/c2w/webtoons/${conceptId}/draft`;
  const viewerUrl = viewerUrlProp ?? `/concept2webtoon/view/${conceptId}`;
  const [view, setView] = useState<DraftView | null>(null);
  const [title, setTitle] = useState("");
  const [modal, setModal] = useState<Modal>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const call = useCallback(async (url: string, init?: RequestInit): Promise<DraftView | null> => {
    const res = await api(url, init);
    const body = (await res.json().catch(() => null)) as (DraftView & { error?: string }) | null;
    if (!res.ok) throw new Error(body?.error ?? `HTTP ${res.status}`);
    return body;
  }, []);

  const apply = (v: DraftView | null) => {
    if (!v) return;
    setView(v);
    setTitle(v.draft.title ?? "");
  };

  useEffect(() => {
    call(base).then(apply, (e: Error) => setErr(e.message));
  }, [base, call]);

  const run = async (fn: () => Promise<DraftView | null>) => {
    setBusy(true);
    setErr(null);
    try {
      apply(await fn());
      return true;
    } catch (e) {
      setErr(e instanceof Error ? e.message : String(e));
      return false;
    } finally {
      setBusy(false);
    }
  };
  // 앱 proxy 가 10MB 넘는 본문을 잘라 읽으므로 보내기 전에 막고 알기 쉽게 알린다
  const json = (method: string, body: unknown): RequestInit => {
    const text = JSON.stringify(body);
    if (text.length > EDIT_LIMITS.maxRequestChars) throw new Error(`저장할 내용이 ${(text.length / 1e6).toFixed(1)}MB 로 너무 큽니다(최대 ${(EDIT_LIMITS.maxRequestChars / 1e6).toFixed(1)}MB). 덧그림·수식 그림을 줄여 주세요.`);
    return { method, headers: { "Content-Type": "application/json" }, body: text };
  };

  // 모달 저장은 실패하면 오류를 모달에 띄우도록 던진다
  const save = async (fn: () => Promise<DraftView | null>) => {
    const v = await fn();
    apply(v);
    setModal(null);
  };

  const saveTitle = () => {
    if (!view || (view.draft.title ?? "") === title.trim()) return;
    void run(() => call(base, json("PATCH", { title: title.trim() || null })));
  };

  const publish = async () => {
    if (!view) return;
    if (!confirm(`편집한 내용을 새 게시 버전(v${(view.activeVersion ?? view.draft.baseVersion) + 1})으로 게시합니다. 지금 게시본 v${view.activeVersion} 은 내려갑니다(삭제되지 않음). 계속할까요?`)) return;
    setBusy(true);
    setErr(null);
    try {
      const res = await api(`${base}/publish`, { method: "POST" });
      const b = (await res.json().catch(() => null)) as { error?: string } | null;
      if (!res.ok) throw new Error(b?.error ?? `HTTP ${res.status}`);
      router.push(viewerUrl);
      router.refresh();
    } catch (e) {
      setErr(e instanceof Error ? e.message : String(e));
      setBusy(false);
    }
  };

  const discard = async () => {
    if (!confirm("초안의 편집을 모두 버립니다. 계속할까요?")) return;
    setBusy(true);
    setErr(null);
    try {
      const res = await api(base, { method: "DELETE" });
      const b = (await res.json().catch(() => null)) as { error?: string } | null;
      if (!res.ok) throw new Error(b?.error ?? `HTTP ${res.status}`);
      router.push(viewerUrl);
      router.refresh();
    } catch (e) {
      setErr(`초안을 버리지 못했습니다: ${e instanceof Error ? e.message : String(e)}`);
    } finally {
      setBusy(false);
    }
  };

  if (!view) {
    return (
      <div className="px-4 py-6 text-sm" data-testid="c2w-edit">
        {err ? (
          <p className="text-red-300" role="alert">편집을 열지 못했습니다: {err} <Link href={viewerUrl} className="text-sky-300 underline">보기로 돌아가기</Link></p>
        ) : (
          <p className="text-gray-400">편집 초안을 여는 중…</p>
        )}
      </div>
    );
  }

  const d = view.draft;
  const panel = (id: string) => d.panels.find((p) => p.id === id)!;
  const multiEpisode = new Set(d.panels.map((p) => p.episodeNo)).size > 1;
  const addRow = (afterId: string | null, noteLabel: string) => (
    <>
      <button type="button" className={rowBtn} disabled={busy} onClick={() => setModal({ kind: "board", afterId })}>판서 추가</button>
      <button type="button" className={rowBtn} disabled={busy} onClick={() => setModal({ kind: "note", afterId })}>{noteLabel}</button>
    </>
  );

  return (
    <div data-testid="c2w-edit">
      <div className="sticky top-0 z-10 flex flex-wrap items-center gap-2 border-b border-white/10 bg-gray-950/95 px-4 py-2 text-xs backdrop-blur">
        <span className="rounded bg-amber-500 px-2 py-0.5 font-semibold text-gray-900">편집 중</span>
        <span className="text-gray-300">v{d.baseVersion} 기준 · 변경 {view.changes}개</span>
        {view.stale && <span className="text-amber-300" role="status">그사이 v{view.activeVersion} 이(가) 게시되어 이 초안은 게시할 수 없습니다. 초안을 버리고 다시 편집하세요.</span>}
        <span className="ml-auto flex items-center gap-2">
          <button type="button" className="rounded bg-sky-600 px-3 py-1 font-semibold text-white hover:bg-sky-500 disabled:opacity-40" disabled={busy || view.stale || view.changes === 0 || d.panels.length === 0} onClick={() => void publish()} data-testid="c2w-edit-publish">게시</button>
          <button type="button" className={rowBtn} disabled={busy} onClick={() => void discard()}>초안 버리기</button>
          <Link href={viewerUrl} className="text-sky-300 underline" title="초안은 그대로 남습니다">나가기</Link>
        </span>
        <p className="w-full text-[11px] text-gray-500">작업 화면에서 다시 게시하거나 되돌리면 이 초안은 게시할 수 없게 됩니다.</p>
      </div>
      {err && <p className="mx-4 mt-2 rounded border border-red-400/40 bg-red-400/10 px-3 py-2 text-xs text-red-200" role="alert">{err}</p>}

      <div className="px-4 py-3">
        <label className="flex flex-col gap-1 text-xs text-gray-400">
          웹툰 제목 (비우면 개념 제목)
          <input
            className="rounded border border-white/15 bg-white/5 px-2 py-1.5 text-lg font-semibold text-white placeholder:text-gray-500"
            value={title}
            maxLength={100}
            placeholder={conceptTitle}
            disabled={busy}
            onChange={(e) => setTitle(e.target.value)}
            onBlur={saveTitle}
            onKeyDown={(e) => {
              if (e.key === "Enter") (e.target as HTMLInputElement).blur();
            }}
            data-testid="c2w-edit-title"
          />
        </label>
      </div>

      <div className="flex justify-end gap-1 px-4 pb-2" data-testid="c2w-edit-top-row">{addRow(null, "노트 패널 추가")}</div>

      {d.panels.map((p, i) => {
        const img = view.images[p.id];
        const tag = SOURCE_LABEL[p.source];
        return (
          <section key={p.id} aria-label={`패널 ${p.id}`} data-testid="c2w-edit-panel">
            {multiEpisode && (i === 0 || d.panels[i - 1].episodeNo !== p.episodeNo) && <h2 className="px-4 py-2 text-sm font-medium text-gray-300">{p.episodeNo}화</h2>}
            <figure className="relative m-0">
              {img?.image ? (
                // eslint-disable-next-line @next/next/no-img-element -- 로그인 쿠키로 읽는 비공개 이미지
                <img src={assetSrc(img.image)} alt={p.altText} width={p.width} height={p.height} className="block h-auto w-full" />
              ) : (
                <div className="flex items-center justify-center bg-white/5 text-sm text-gray-400" style={{ aspectRatio: `${p.width} / ${p.height}` }}>이미지를 찾을 수 없습니다</div>
              )}
              <figcaption className="absolute left-2 top-2 flex gap-1 text-[11px]">
                <span className="rounded bg-black/60 px-1.5 py-0.5 text-gray-200">{p.id}</span>
                {tag && <span className="rounded bg-amber-500/90 px-1.5 py-0.5 font-semibold text-gray-900">{tag}</span>}
              </figcaption>
            </figure>
            <div className="flex justify-end gap-1 px-4 py-2">
              <button type="button" className={rowBtn} disabled={busy} onClick={() => setModal(p.source === "board" || p.source === "note" ? { kind: "redraw", id: p.id } : { kind: "edit", id: p.id })}>패널 편집</button>
              {addRow(p.id, "노트 추가")}
              <button
                type="button"
                className={`${rowBtn} text-red-300`}
                disabled={busy || d.panels.length <= 1}
                title={d.panels.length <= 1 ? "패널을 하나 이상 남겨야 합니다" : undefined}
                onClick={() => {
                  if (confirm(`패널 ${p.id} 을(를) 초안에서 지웁니다. 계속할까요?`)) void run(() => call(`${base}/panels?id=${encodeURIComponent(p.id)}`, { method: "DELETE" }));
                }}
              >
                삭제
              </button>
            </div>
          </section>
        );
      })}

      {modal && (modal.kind === "board" || modal.kind === "note") && (
        <BoardNoteModal
          mode={modal.kind}
          width={d.width}
          onCancel={() => setModal(null)}
          onSave={(r: BoardNoteResult) => save(() => call(`${base}/panels`, json("POST", { kind: modal.kind, afterId: modal.afterId, png: r.png, canvas: r.canvas, altText: r.altText })))}
        />
      )}
      {modal?.kind === "redraw" && (
        <BoardNoteModal
          mode={panel(modal.id).source === "board" ? "board" : "note"}
          width={d.width}
          initial={{ canvas: panel(modal.id).canvas, height: panel(modal.id).height }}
          onCancel={() => setModal(null)}
          onSave={(r) => save(() => call(`${base}/panels`, json("PUT", { mode: "redraw", id: modal.id, png: r.png, canvas: r.canvas, altText: r.altText })))}
        />
      )}
      {modal?.kind === "edit" && (
        <PanelEditModal
          width={d.width}
          panel={panel(modal.id)}
          rawUrl={view.images[modal.id]?.raw != null ? assetSrc(view.images[modal.id].raw as number | string) : null}
          baseUrl={assetSrc(view.images[modal.id]?.base as number | string)}
          render={async (req: RenderReq) => {
            const res = await api(`${base}/render`, json("POST", req));
            const b = (await res.json().catch(() => null)) as (RenderRes & { error?: string }) | null;
            if (!res.ok || !b) throw new Error(b?.error ?? `HTTP ${res.status}`);
            return b;
          }}
          renderBoard={async (items) => {
            const res = await api(`${base}/board`, json("POST", { id: modal.id, items }));
            const b = (await res.json().catch(() => null)) as { items: BoardTextImage[]; error?: string } | null;
            if (!res.ok || !b) throw new Error(b?.error ?? `HTTP ${res.status}`);
            return b.items;
          }}
          onCancel={() => setModal(null)}
          // 원본 그림을 받아 말풍선을 고쳤을 때만 서버가 말풍선을 다시 굽는다(아니면 게시 그림 위에 덧그림·잘라내기만)
          onSave={(r: PanelEditResult) => save(() => call(`${base}/panels`, json("PUT", { mode: "edit", id: modal.id, ...r })))}
        />
      )}
    </div>
  );
}
