import { DeleteObjectCommand, GetObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import type { ObjectStorage } from "../runner.ts";

// 객체 저장소(기존 MinIO, S3_*). 키의 한글은 NFC. dev 와 prod 는 접두사(webtoon/dev, webtoon/prod)로 나눈다.
export function s3Storage(env: Record<string, string | undefined> = process.env): ObjectStorage {
  const client = new S3Client({
    endpoint: env.S3_ENDPOINT || "https://s3.qoolla.com",
    region: "us-east-1",
    forcePathStyle: (env.S3_FORCE_PATH_STYLE || "true").toLowerCase() === "true",
    credentials: { accessKeyId: env.S3_ACCESS_KEY_ID || "", secretAccessKey: env.S3_SECRET_ACCESS_KEY || "" },
    // 응답 없는 요청이 합성·렌더를 무기한 멈추지 않게 시간 제한을 둔다(넘으면 SDK 가 재시도, 기본 3회)
    requestHandler: { connectionTimeout: 10_000, requestTimeout: 60_000 },
    maxAttempts: 3,
  });
  const bucket = env.S3_BUCKET || "qoollastorage";
  return {
    async put(key, body, contentType) {
      await client.send(new PutObjectCommand({ Bucket: bucket, Key: key.normalize("NFC"), Body: body, ContentType: contentType }));
    },
    async get(key) {
      try {
        const r = await client.send(new GetObjectCommand({ Bucket: bucket, Key: key.normalize("NFC") }));
        return r.Body ? await r.Body.transformToByteArray() : null;
      } catch (e) {
        if ((e as { name?: string }).name === "NoSuchKey") return null;
        throw e;
      }
    },
    async delete(key) {
      await client.send(new DeleteObjectCommand({ Bucket: bucket, Key: key.normalize("NFC") }));
    },
  };
}

// --write 없는 실행·테스트용. 바이트를 들고 있어 render → compose 를 한 프로세스 안에서 이어 돌릴 수 있다.
export function memoryStorage(): ObjectStorage & { objects: Map<string, { bytes: number; contentType: string; body: Uint8Array }> } {
  const objects = new Map<string, { bytes: number; contentType: string; body: Uint8Array }>();
  return {
    objects,
    async put(key, body, contentType) {
      const b = typeof body === "string" ? new TextEncoder().encode(body) : body;
      objects.set(key, { bytes: b.length, contentType, body: b });
    },
    async get(key) {
      return objects.get(key)?.body ?? null;
    },
    async delete(key) {
      objects.delete(key);
    },
  };
}
