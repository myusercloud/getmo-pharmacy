import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { mkdir, writeFile } from "fs/promises";
import path from "path";
import { requirePermission, AuthError } from "@/lib/auth";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

const MIME_EXT: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};
const MAX = 8 * 1024 * 1024;

/**
 * Product image upload. Local disk driver for self-hosted deployments.
 * For Vercel/object storage, replace the write with your S3/CDN driver and
 * return the public URL — see README ("Product images").
 */
export async function POST(request: Request) {
  try {
    await requirePermission("products:write");
  } catch (err) {
    const status = err instanceof AuthError ? err.status : 403;
    return NextResponse.json({ error: "Forbidden" }, { status });
  }

  const form = await request.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "No file provided." }, { status: 400 });
  }
  const ext = MIME_EXT[file.type];
  if (!ext) {
    return NextResponse.json({ error: "Upload a JPG, PNG or WebP image." }, { status: 400 });
  }
  if (file.size > MAX) {
    return NextResponse.json({ error: "Image must be under 8MB." }, { status: 400 });
  }

  const bytes = Buffer.from(await file.arrayBuffer());

  // Serverless/Vercel filesystems are read-only — store in PostgreSQL and
  // serve through the public product-file route when using the DB driver.
  if (["database", "db"].includes((process.env.STORAGE_DRIVER || "local").toLowerCase())) {
    const blob = await prisma.publicFile.create({
      data: { data: new Uint8Array(bytes), mimeType: file.type, size: bytes.byteLength },
    });
    return NextResponse.json({ url: `/api/files/products/${blob.id}` });
  }

  const name = `${randomUUID()}.${ext}`;
  const dir = path.join(process.cwd(), "public", "uploads", "products");
  await mkdir(dir, { recursive: true });
  await writeFile(path.join(dir, name), bytes, { mode: 0o644 });

  return NextResponse.json({ url: `/uploads/products/${name}` });
}
