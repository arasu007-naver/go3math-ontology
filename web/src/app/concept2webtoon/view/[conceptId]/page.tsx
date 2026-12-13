import Link from "next/link";
import { notFound } from "next/navigation";
import AppHeader from "@/components/AppHeader";
import { publishedWebtoonView } from "@/lib/server/c2wViewerService";

// 게시된 웹툰 뷰어: 활성 게시 버전의 세로 스크롤 세그먼트를 순서대로 보여 준다(로그인은 proxy 가 확인).
// 이미지는 /api/c2w/assets/[id] 가 비공개 버킷에서 읽어 준다. 대사는 화면 낭독기용 숨김 텍스트로 붙인다.
export default async function WebtoonViewPage({
  params,
}: PageProps<"/concept2webtoon/view/[conceptId]">) {
  const conceptId = Number.parseInt((await params).conceptId, 10);
  if (!Number.isFinite(conceptId) || conceptId <= 0) notFound();
  const view = await publishedWebtoonView(conceptId);
  if (!view) notFound();
  return (
    <>
      <AppHeader subtitle="Concept → Webtoon · 보기" />
      {/* 루트 body 가 h-screen·overflow-hidden 이라 페이지가 직접 스크롤 영역을 가진다 */}
      <div
        className="min-h-0 flex-1 overflow-y-auto"
        data-testid="c2w-viewer-scroll"
      >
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
            </span>
          </div>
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
      </div>
    </>
  );
}
