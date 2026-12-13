import { PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import type { ObjectStorage } from "../runner.ts";

// 객체 저장소(기존 MinIO, S3_*). 키의 한글은 NFC. dev 와 prod 는 접두사(webtoon/dev, webtoon/prod)로 나눈다.
export function s3Storage(env: Record<string, string | undefined> = process.env): ObjectStorage {
  const client = new S3Client({
    endpoint: env.S3_ENDPOINT || "https://s3.qoolla.com",
    region: "us-east-1",
    forcePathStyle: (env.S3_FORCE_PATH_STYLE || "true").toLowerCase() === "true",
    credentials: { accessKeyId: env.S3_ACCESS_KEY_ID || "", secretAccessKey: env.S3_SECRET_ACCESS_KEY || "" },
  });
  const bucket = env.S3_BUCKET || "qoollastorage";
  return {
    async put(key, body, contentType) {
      await client.send(new PutObjectCommand({ Bucket: bucket, Key: key.normalize("NFC"), Body: body, ContentType: contentType }));
    },
  };
}

// --write 없는 실행·테스트용
export function memoryStorage(): ObjectStorage & { objects: Map<string, { bytes: number; contentType: string }> } {
  const objects = new Map<string, { bytes: number; contentType: string }>();
  return { objects, async put(key, body, contentType) { objects.set(key, { bytes: typeof body === "string" ? Buffer.byteLength(body) : body.length, contentType }); } };
}
