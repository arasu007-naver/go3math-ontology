import { fetchBoardImage } from "@/lib/c2w/boardImage";
import { IMAGE_PUBLIC_BASE } from "@/lib/imageSource";
import {
  collectImageRefs,
  collectImageTargets,
  directMdImageKeyOf,
  imageFileNameFromUrl,
  rewriteImageRefs,
  uniqueImageFileName,
} from "@/lib/mdViewer";
import { imageUrlOf, publicBase } from "./imageSource";
import { putBytes } from "./s3";

export const DIRECT_MD_IMAGE_CONCURRENCY = 4;
export const DIRECT_MD_IMAGE_MAX = 200;

export interface DirectMdImagesResult {
  content: string;
  images: { total: number; migrated: number; failed: { url: string; error: string }[] };
}

export async function migrateDirectMdImages(args: {
  fileName: string;
  content: string;
  sourceUrl?: string;
}): Promise<DirectMdImagesResult> {
  const { fileName, content, sourceUrl } = args;
  const bases = [IMAGE_PUBLIC_BASE, publicBase()];
  const opts = { bases, sourceUrl };
  const urls = collectImageRefs(content, opts);
  if (urls.length === 0) return { content, images: { total: 0, migrated: 0, failed: [] } };

  const newUrls = new Map<string, string>();
  const failed: { url: string; error: string }[] = [];
  const used = new Set<string>();
  const targets = urls.slice(0, DIRECT_MD_IMAGE_MAX);
  for (const u of urls.slice(DIRECT_MD_IMAGE_MAX)) failed.push({ url: u, error: "limit" });

  let next = 0;
  const worker = async () => {
    while (next < targets.length) {
      const url = targets[next++];
      try {
        const r = await fetchBoardImage(url);
        if ("error" in r) {
          failed.push({ url, error: r.error });
          continue;
        }
        const name = uniqueImageFileName(imageFileNameFromUrl(url, r.mime), used);
        used.add(name);
        const key = directMdImageKeyOf(fileName, name);
        await putBytes(key, r.bytes, r.mime);
        newUrls.set(url, imageUrlOf(key));
      } catch (e) {
        failed.push({ url, error: e instanceof Error ? e.message : "save failed" });
      }
    }
  };
  await Promise.all(Array.from({ length: Math.min(DIRECT_MD_IMAGE_CONCURRENCY, targets.length) }, worker));

  const map = new Map<string, string>();
  for (const t of collectImageTargets(content, opts)) {
    const n = newUrls.get(t.url);
    if (n) map.set(t.dest, n);
  }
  failed.sort((a, b) => urls.indexOf(a.url) - urls.indexOf(b.url));
  return {
    content: rewriteImageRefs(content, map),
    images: { total: urls.length, migrated: newUrls.size, failed },
  };
}
