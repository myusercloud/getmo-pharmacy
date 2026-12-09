import { prisma } from "@/lib/db";
import { formatDate } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { PageHeader, TableShell, Th, Td } from "@/components/admin/ui";
import { Rating } from "@/components/ui/rating";
import { ReviewModeration } from "@/components/admin/admin-controls";

export const dynamic = "force-dynamic";

export default async function ReviewsPage() {
  const reviews = await prisma.review.findMany({
    orderBy: { createdAt: "desc" },
    take: 100,
    include: { product: { select: { name: true, slug: true } } },
  });

  return (
    <div>
      <PageHeader title="Reviews" description="Moderate customer reviews before they appear publicly." />
      <TableShell>
        <thead className="border-b border-ink-100 bg-cream-50">
          <tr><Th>Product</Th><Th>Reviewer</Th><Th>Rating</Th><Th>Review</Th><Th>Status</Th><Th className="text-right">Action</Th></tr>
        </thead>
        <tbody className="divide-y divide-ink-100">
          {reviews.map((r) => (
            <tr key={r.id}>
              <Td className="max-w-48 truncate text-xs font-medium text-ink-800">{r.product.name}</Td>
              <Td className="text-xs">{r.name}<span className="block text-[11px] text-ink-400">{formatDate(r.createdAt)}</span></Td>
              <Td><Rating value={r.rating} size={12} /></Td>
              <Td className="max-w-64"><span className="line-clamp-2 text-xs text-ink-600">{r.title ? `${r.title} — ` : ""}{r.body}</span></Td>
              <Td>{r.isApproved ? <Badge variant="success">Published</Badge> : <Badge variant="warning">Pending</Badge>}</Td>
              <Td><ReviewModeration reviewId={r.id} approved={r.isApproved} /></Td>
            </tr>
          ))}
          {reviews.length === 0 && <tr><Td className="py-10 text-center text-ink-500">No reviews yet.</Td></tr>}
        </tbody>
      </TableShell>
    </div>
  );
}
