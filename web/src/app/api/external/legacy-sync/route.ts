import { kgPool } from "@/lib/p2c/server/db";
import { handleLegacySync } from "@/lib/server/legacySyncService";

// POST /api/external/legacy-sync { sourceType, sourceId } — admin-web 서버가 수정 직후 부른다(X-Legacy-Sync-Secret 인증).
export async function POST(request: Request) {
  return handleLegacySync(request, process.env, () => kgPool("dev"));
}
