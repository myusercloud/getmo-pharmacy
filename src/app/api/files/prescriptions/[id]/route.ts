import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser, isStaff } from "@/lib/auth";
import { roleCan } from "@/lib/rbac";
import { readPrivateFile } from "@/lib/storage";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const prescription = await prisma.prescription.findUnique({
    where: { id },
    select: { userId: true, fileKey: true, mimeType: true, fileName: true },
  });
  if (!prescription) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const owns = prescription.userId === user.id;
  const staffCanView =
    isStaff(user.role) && roleCan(user.role, "prescriptions:read");
  if (!owns && !staffCanView) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const data = await readPrivateFile(prescription.fileKey);
    return new NextResponse(new Uint8Array(data), {
      headers: {
        "Content-Type": prescription.mimeType,
        "Content-Disposition": `inline; filename="${encodeURIComponent(prescription.fileName)}"`,
        "Cache-Control": "private, no-store, max-age=0",
        "X-Content-Type-Options": "nosniff",
        "Content-Security-Policy": "default-src 'none'; sandbox",
      },
    });
  } catch {
    return NextResponse.json({ error: "File unavailable" }, { status: 404 });
  }
}
