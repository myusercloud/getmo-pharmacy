import "server-only";
import { randomUUID } from "crypto";
import { mkdir, writeFile, readFile, unlink } from "fs/promises";
import path from "path";
import { prisma } from "@/lib/db";

export type StoredFile = {
  key: string;
  size: number;
  mimeType: string;
};

const LOCAL_ROOT = path.join(process.cwd(), "storage", "private");

const ALLOWED_MIME = new Map<string, string>([
  ["image/jpeg", "jpg"],
  ["image/png", "png"],
  ["image/webp", "webp"],
  ["application/pdf", "pdf"],
]);

export const MAX_UPLOAD_BYTES = 4 * 1024 * 1024; // 4 MB (fits serverless request limits)

export function isAllowedUpload(mimeType: string, size: number) {
  return ALLOWED_MIME.has(mimeType) && size > 0 && size <= MAX_UPLOAD_BYTES;
}

function driver() {
  return (process.env.STORAGE_DRIVER || "local").toLowerCase();
}

function safeExt(mimeType: string) {
  return ALLOWED_MIME.get(mimeType) || "bin";
}

/**
 * Persist a private file. Returns an opaque storage key.
 * Keys are never exposed as public URLs — content must be streamed through an
 * authenticated route that checks ownership / staff permission.
 */
export async function savePrivateFile(
  data: Buffer,
  mimeType: string,
  prefix = "prescriptions",
): Promise<StoredFile> {
  if (!ALLOWED_MIME.has(mimeType)) {
    throw new Error("Unsupported file type. Upload a JPG, PNG, WebP or PDF.");
  }
  if (data.byteLength > MAX_UPLOAD_BYTES) {
    throw new Error("File is too large. Maximum size is 4MB.");
  }
  if (driver() === "database" || driver() === "db") {
    const blob = await prisma.privateFile.create({
      data: { data: new Uint8Array(data), mimeType, size: data.byteLength },
    });
    return { key: `db:${blob.id}`, size: data.byteLength, mimeType };
  }

  const key = `${prefix}/${new Date().getUTCFullYear()}/${randomUUID()}.${safeExt(mimeType)}`;

  if (driver() === "s3") {
    const { S3Client, PutObjectCommand } = await import("@aws-sdk/client-s3");
    const client = new S3Client({
      region: process.env.S3_REGION || "us-east-1",
      endpoint: process.env.S3_ENDPOINT || undefined,
      forcePathStyle: process.env.S3_FORCE_PATH_STYLE !== "false",
      credentials: {
        accessKeyId: process.env.S3_ACCESS_KEY_ID || "",
        secretAccessKey: process.env.S3_SECRET_ACCESS_KEY || "",
      },
    });
    const bucket = process.env.S3_BUCKET;
    if (!bucket) throw new Error("S3_BUCKET is not configured.");
    await client.send(
      new PutObjectCommand({
        Bucket: bucket,
        Key: key,
        Body: data,
        ContentType: mimeType,
        ACL: "private",
      }),
    );
  } else {
    const full = path.join(LOCAL_ROOT, key);
    await mkdir(path.dirname(full), { recursive: true });
    await writeFile(full, data, { mode: 0o600 });
  }

  return { key, size: data.byteLength, mimeType };
}

export async function readPrivateFile(key: string) {
  // Prevent path traversal.
  if (key.startsWith("db:")) {
    const file = await prisma.privateFile.findUnique({
      where: { id: key.slice(3) },
    });
    if (!file) throw new Error("File not found.");
    return Buffer.from(file.data);
  }

  const normalized = path.normalize(key);
  if (normalized.startsWith("..") || path.isAbsolute(normalized)) {
    throw new Error("Invalid storage key.");
  }
  if (driver() === "s3") {
    const { S3Client, GetObjectCommand } = await import("@aws-sdk/client-s3");
    const client = new S3Client({
      region: process.env.S3_REGION || "us-east-1",
      endpoint: process.env.S3_ENDPOINT || undefined,
      forcePathStyle: process.env.S3_FORCE_PATH_STYLE !== "false",
      credentials: {
        accessKeyId: process.env.S3_ACCESS_KEY_ID || "",
        secretAccessKey: process.env.S3_SECRET_ACCESS_KEY || "",
      },
    });
    const bucket = process.env.S3_BUCKET;
    if (!bucket) throw new Error("S3_BUCKET is not configured.");
    const res = await client.send(
      new GetObjectCommand({ Bucket: bucket, Key: normalized }),
    );
    const bytes = await res.Body?.transformToByteArray();
    if (!bytes) throw new Error("File not found.");
    return Buffer.from(bytes);
  }

  const full = path.join(LOCAL_ROOT, normalized);
  return readFile(full);
}

export async function deletePrivateFile(key: string) {
  if (key.startsWith("db:")) {
    await prisma.privateFile.deleteMany({ where: { id: key.slice(3) } });
    return;
  }
  const normalized = path.normalize(key);
  if (normalized.startsWith("..") || path.isAbsolute(normalized)) return;
  if (driver() === "s3") {
    const { S3Client, DeleteObjectCommand } = await import("@aws-sdk/client-s3");
    const client = new S3Client({
      region: process.env.S3_REGION || "us-east-1",
      endpoint: process.env.S3_ENDPOINT || undefined,
      forcePathStyle: process.env.S3_FORCE_PATH_STYLE !== "false",
      credentials: {
        accessKeyId: process.env.S3_ACCESS_KEY_ID || "",
        secretAccessKey: process.env.S3_SECRET_ACCESS_KEY || "",
      },
    });
    const bucket = process.env.S3_BUCKET;
    if (bucket) {
      await client.send(
        new DeleteObjectCommand({ Bucket: bucket, Key: normalized }),
      );
    }
    return;
  }
  try {
    await unlink(path.join(LOCAL_ROOT, normalized));
  } catch {
    // ignore missing file
  }
}
