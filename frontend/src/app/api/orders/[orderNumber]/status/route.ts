import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { prisma } from "@/lib/db";
import { getCurrentUser, isStaff } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ orderNumber: string }> },
) {
  const { orderNumber } = await params;
  const order = await prisma.order.findUnique({
    where: { orderNumber },
    select: { userId: true, status: true, paymentStatus: true },
  });
  if (!order) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const user = await getCurrentUser();
  const store = await cookies();
  const allowedBySession = user && (isStaff(user.role) || order.userId === user.id);
  const allowedByCookie = store.get("getmo_last_order")?.value === orderNumber;
  if (!allowedBySession && !allowedByCookie) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  return NextResponse.json(
    { status: order.status, paymentStatus: order.paymentStatus },
    { headers: { "Cache-Control": "no-store" } },
  );
}
