import { fetchBoardImage } from "@/lib/c2w/boardImage";
import { IMAGE_PUBLIC_BASE } from "@/lib/imageSource";
import { migrateImagesCore } from "@/lib/mdViewer";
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
  return migrateImagesCore(args, {
    fetchImage: fetchBoardImage as never,
    putImage: (key, bytes, mime) => putBytes(key, bytes as never, mime),
    urlOf: imageUrlOf,
    bases: [IMAGE_PUBLIC_BASE, publicBase()],
    concurrency: DIRECT_MD_IMAGE_CONCURRENCY,
    max: DIRECT_MD_IMAGE_MAX,
  });
}
