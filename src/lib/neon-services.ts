import {
  DeleteObjectCommand,
  GetObjectCommand,
  HeadBucketCommand,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import { createRealtime, rawSql, type SealedLiveQuery } from "@neon/realtime/server";

export const NEON_UPLOADS_BUCKET = "uploads";

let cachedS3Client: S3Client | null = null;
let cachedRealtime: ReturnType<typeof createRealtime> | null = null;

function getDatabaseNameFromUrl(databaseUrl: string): string {
  const parsed = new URL(databaseUrl);
  const dbName = parsed.pathname.replace(/^\/+/, "");
  if (!dbName) {
    throw new Error("DATABASE_URL does not include a database name");
  }
  return dbName;
}

export function isNeonStorageConfigured(): boolean {
  return Boolean(
    process.env.AWS_ENDPOINT_URL_S3?.trim() &&
      process.env.AWS_ACCESS_KEY_ID?.trim() &&
      process.env.AWS_SECRET_ACCESS_KEY?.trim(),
  );
}

export function getNeonS3Client(): S3Client {
  const endpoint = process.env.AWS_ENDPOINT_URL_S3?.trim();
  const accessKeyId = process.env.AWS_ACCESS_KEY_ID?.trim();
  const secretAccessKey = process.env.AWS_SECRET_ACCESS_KEY?.trim();
  const region = process.env.AWS_REGION?.trim() || "us-east-2";

  if (!endpoint || !accessKeyId || !secretAccessKey) {
    throw new Error("Neon Object Storage credentials are not configured");
  }

  if (!cachedS3Client) {
    cachedS3Client = new S3Client({
      endpoint,
      region,
      forcePathStyle: true,
      credentials: {
        accessKeyId,
        secretAccessKey,
      },
    });
  }

  return cachedS3Client;
}

export async function uploadToNeonStorage(
  key: string,
  body: Uint8Array,
  contentType: string,
): Promise<void> {
  const client = getNeonS3Client();
  await client.send(
    new PutObjectCommand({
      Bucket: NEON_UPLOADS_BUCKET,
      Key: key,
      Body: body,
      ContentType: contentType,
    }),
  );
}

export async function getFromNeonStorage(key: string) {
  const client = getNeonS3Client();
  return client.send(
    new GetObjectCommand({
      Bucket: NEON_UPLOADS_BUCKET,
      Key: key,
    }),
  );
}

export async function deleteFromNeonStorage(key: string): Promise<void> {
  const client = getNeonS3Client();
  await client.send(
    new DeleteObjectCommand({
      Bucket: NEON_UPLOADS_BUCKET,
      Key: key,
    }),
  );
}

export async function headNeonUploadsBucket(): Promise<void> {
  const client = getNeonS3Client();
  await client.send(
    new HeadBucketCommand({
      Bucket: NEON_UPLOADS_BUCKET,
    }),
  );
}

export function isNeonFunctionsConfigured(): boolean {
  return Boolean(
    process.env.NEON_BRANCH_ID?.trim() && process.env.NEON_FUNCTION_HOST_SUFFIX?.trim(),
  );
}

export function getNeonFunctionUrl(slug = "hello"): string {
  const branchId = process.env.NEON_BRANCH_ID?.trim();
  const rawSuffix = process.env.NEON_FUNCTION_HOST_SUFFIX?.trim();
  if (!branchId || !rawSuffix) {
    throw new Error("Neon Functions env vars are not configured");
  }
  const normalizedSuffix = rawSuffix.startsWith(".") ? rawSuffix : `.${rawSuffix}`;
  return `https://${branchId}-${slug}${normalizedSuffix}/`;
}

export async function invokeNeonFunction(slug = "hello"): Promise<{
  ok: boolean;
  status: number;
  body: string;
  url: string;
}> {
  const url = getNeonFunctionUrl(slug);
  const res = await fetch(url, { cache: "no-store" });
  const body = await res.text();
  return {
    ok: res.ok,
    status: res.status,
    body,
    url,
  };
}

export function isNeonRealtimeConfigured(): boolean {
  return Boolean(
    process.env.NEON_REALTIME_URL?.trim() &&
      process.env.NEON_REALTIME_SECRET?.trim() &&
      process.env.DATABASE_URL?.trim(),
  );
}

function getNeonRealtimeServer() {
  const secret = process.env.NEON_REALTIME_SECRET?.trim();
  const databaseUrl = process.env.DATABASE_URL?.trim();
  if (!secret || !databaseUrl) {
    throw new Error("Neon Realtime is not configured");
  }

  if (!cachedRealtime) {
    cachedRealtime = createRealtime({
      secret,
      db: getDatabaseNameFromUrl(databaseUrl),
      debugMode: process.env.NODE_ENV === "development",
    });
  }

  return cachedRealtime;
}

export interface ExhibitTributeRow {
  id: number;
  slug: string;
  tribute_count: number;
}

export async function sealExhibitTributesQuery(): Promise<{
  url: string;
  sealedQuery: SealedLiveQuery<ExhibitTributeRow>;
}> {
  const url = process.env.NEON_REALTIME_URL?.trim();
  if (!url) {
    throw new Error("NEON_REALTIME_URL is not configured");
  }

  const realtime = getNeonRealtimeServer();
  const query = rawSql<ExhibitTributeRow>(
    "SELECT id, slug, tribute_count FROM exhibits WHERE status = $1 ORDER BY id ASC",
    ["approved"],
  );
  const sealedQuery = await realtime.seal({ query });

  return { url, sealedQuery };
}
