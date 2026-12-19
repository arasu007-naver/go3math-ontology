import { requireSession } from "@/lib/server/auth";
import { getBytes } from "@/lib/server/s3";
import { handleImageDownload } from "@/lib/imageDownload";

export async function GET(req: Request) {
  return handleImageDownload(req, { requireSession, getBytes });
}
