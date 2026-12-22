import Link from "next/link";
import { notFound } from "next/navigation";
import AppHeader from "@/components/AppHeader";
import RollbackWebtoonButton from "@/components/c2w/RollbackWebtoonButton";
import InstagramPublishButton from "@/components/instagram/InstagramPublishButton";
import ViewerEditClient from "@/components/c2w/ViewerEditClient";
import { versionParam } from "@/lib/c2w/viewer";
import { publishedWebtoonView, webtoonVersions } from "@/lib/server/c2wViewerService";

// 게시된 웹툰 뷰어: 활성 게시 버전(?v=N 이면 그 이전 버전)의 세로 스크롤 세그먼트를 순서대로 보여 준다(로그인은 proxy 가 확인).
// 이미지는 /api/c2w/assets/[id] 가 비공개 버킷에서 읽어 준다. 대사는 화면 낭독기용 숨김 텍스트로 붙인다.
// ?edit=1 이면 편집 모드(ViewerEditClient): 편집은 초안에 모이고 게시해야 새 버전이 된다.
export default async function WebtoonViewPage({
  params,
  searchParams,
}: PageProps<"/concept2webtoon/view/[conceptId]">) {
  const conceptId = Number.parseInt((await params).conceptId, 10);
  if (!Number.isFinite(conceptId) || conceptId <= 0) notFound();
  const sp = await searchParams;
  const version = versionParam(sp.v);
  if (version === undefined) notFound();
  const editing = sp.edit === "1" && version === null; // 편집 모드는 지금 게시본에서만
  const [view, versions] = await Promise.all([publishedWebtoonView(conceptId, version), webtoonVersions(conceptId)]);
  if (!view) notFound();
  const current = versions.find((x) => x.active);
  const href = (v: number) => `/concept2webtoon/view/${conceptId}${current?.version === v ? "" : `?v=${v}`}`;
  return (
    <>
      <AppHeader subtitle="Concept → Webtoon · 보기" />
      {/* 루트 body 가 h-screen·overflow-hidden 이라 페이지가 직접 스크롤 영역을 가진다 */}
      <div
        className="min-h-0 flex-1 overflow-y-auto"
        data-testid="c2w-viewer-scroll"
      >
        {editing ? (
          <main className="mx-auto max-w-[800px] pb-16" data-testid="c2w-viewer-edit">
            <ViewerEditClient conceptId={conceptId} conceptTitle={view.conceptTitle} />
          </main>
        ) : (
        <main className="mx-auto max-w-[800px] pb-16" data-testid="c2w-viewer">
          <div className="flex items-baseline justify-between gap-3 px-4 py-3">
            <h1 className="text-lg font-semibold">{view.title}</h1>
            <span className="shrink-0 text-xs text-gray-400">
              게시 v{view.version} · {view.panelCount}패널 ·{" "}
              {view.publishedAt.slice(0, 10)}{" "}
              <Link
                href={`/concept2webtoon?concept=${conceptId}`}
                className="text-sky-300 underline"
              >
                작업 화면
              </Link>
              {view.active && version === null && (
                <>
                  {" "}
                  <Link href={`/concept2webtoon/view/${conceptId}?edit=1`} className="ml-1 rounded border border-white/20 px-2 py-0.5 text-gray-200 hover:bg-white/10" data-testid="c2w-viewer-edit-btn">
                    수정
                  </Link>
                  {" "}
                  <InstagramPublishButton source="c2w" itemId={conceptId} testId="c2w-viewer-instagram-btn" />
                </>
              )}
            </span>
          </div>
          {versions.length > 1 && (
            <nav aria-label="게시 버전" className="flex flex-wrap items-center gap-1 px-4 pb-2 text-xs" data-testid="c2w-viewer-versions">
              <span className="text-gray-400">버전</span>
              {versions.map((x) => (
                <Link
                  key={x.version}
                  href={href(x.version)}
                  aria-current={x.version === view.version ? "page" : undefined}
                  className={`rounded-full px-2 py-0.5 ${x.version === view.version ? "bg-sky-600 text-white" : "bg-white/5 text-gray-300 hover:bg-white/10"}`}
                  title={`${x.publishedAt.slice(0, 10)} 게시 · ${x.panelCount}패널${x.sameAs ? ` · v${x.sameAs} 로 되돌림` : ""}`}
                >
                  v{x.version}{x.sameAs ? `=v${x.sameAs}` : ""}{x.active ? " (현재)" : ""}
                </Link>
              ))}
            </nav>
          )}
          {!view.active && (
            <div className="mx-4 mb-2 flex flex-wrap items-center gap-2 rounded border border-amber-400/40 bg-amber-400/5 px-3 py-2 text-xs text-amber-200" data-testid="c2w-viewer-old">
              <span>이전 게시본 v{view.version}입니다{view.supersededAt ? ` (${view.supersededAt.slice(0, 10)}에 내려감)` : ""}.</span>
              {current && (
                <Link href={href(current.version)} className="text-sky-300 underline">
                  현재 v{current.version} 보기
                </Link>
              )}
              <RollbackWebtoonButton conceptId={conceptId} version={view.version} current={current?.version ?? null} />
            </div>
          )}
          {view.episodes.map((e) => (
            <section key={e.no} aria-label={`${e.no}화`}>
              {view.episodes.length > 1 && (
                <h2 className="px-4 py-2 text-sm font-medium text-gray-300">
                  {e.no}화
                </h2>
              )}
              {e.segments.map((s) => (
                <figure key={s.key} className="m-0">
                  {s.assetId ? (
                    // eslint-disable-next-line @next/next/no-img-element -- 로그인 쿠키로 읽는 비공개 이미지라 next/image 최적화를 쓰지 않는다
                    <img
                      src={`/api/c2w/assets/${s.assetId}`}
                      alt={s.alt}
                      width={s.width}
                      height={s.height}
                      loading="lazy"
                      className="block h-auto w-full"
                    />
                  ) : (
                    <div
                      className="flex items-center justify-center bg-white/5 text-sm text-gray-400"
                      style={{ aspectRatio: `${s.width} / ${s.height}` }}
                    >
                      이미지를 찾을 수 없습니다
                    </div>
                  )}
                  {s.lines.length > 0 && (
                    <figcaption className="sr-only">
                      {s.lines.join(" ")}
                    </figcaption>
                  )}
                </figure>
              ))}
            </section>
          ))}
        </main>
        )}
      </div>
    </>
  );
}
