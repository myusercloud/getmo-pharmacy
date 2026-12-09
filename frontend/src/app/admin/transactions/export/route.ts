import { prisma } from "@/lib/db";
import { requirePermission, AuthError } from "@/lib/auth";

export const dynamic = "force-dynamic";

function csvEscape(value: unknown) {
  const s = value === null || value === undefined ? "" : String(value);
  return `"${s.replace(/"/g, '""')}"`;
}

export async function GET() {
  try {
    await requirePermission("transactions:read");
  } catch (err) {
    const status = err instanceof AuthError ? err.status : 403;
    return new Response("Forbidden", { status });
  }

  const payments = await prisma.payment.findMany({
    orderBy: { createdAt: "desc" },
    take: 5000,
    include: { order: { select: { orderNumber: true } } },
  });

  const header = [
    "Date",
    "Order",
    "Provider",
    "Method",
    "Amount (KES)",
    "Status",
    "CheckoutRequestID",
    "Receipt",
    "Phone",
    "Failure",
  ];
  const rows = payments.map((p) => [
    p.createdAt.toISOString(),
    p.order.orderNumber,
    p.provider,
    p.method,
    Number(p.amount).toFixed(2),
    p.status,
    p.checkoutRequestId ?? "",
    p.providerReceipt ?? "",
    p.phone ?? "",
    p.failureReason ?? "",
  ]);

  const csv = [header, ...rows].map((r) => r.map(csvEscape).join(",")).join("\n");

  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="getmo-transactions-${new Date().toISOString().slice(0, 10)}.csv"`,
    },
  });
}
