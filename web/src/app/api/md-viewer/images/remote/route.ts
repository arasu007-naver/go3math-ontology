import { requireSession } from "@/lib/server/auth";
import { fetchBoardImage } from "@/lib/c2w/boardImage";
import { handleRemoteImageDownload } from "@/lib/imageDownload";

export async function GET(req: Request) {
  return handleRemoteImageDownload(req, { requireSession, fetchImage: (u) => fetchBoardImage(u) });
}
