import type { Metadata } from "next";
import Link from "next/link";
import { Heart } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { ProductCard } from "@/components/shop/product-card";
import { EmptyState } from "@/components/ui/states";
import { buttonVariants } from "@/components/ui/button";
import { WishlistRemoveButton } from "@/components/account/account-forms";

export const metadata: Metadata = {
  title: "My wishlist",
  robots: { index: false, follow: false },
};

export default async function WishlistPage() {
  const user = await requireUser();
  const wishlist = await prisma.wishlist.findUnique({
    where: { userId: user.id },
    include: {
      items: {
        orderBy: { createdAt: "desc" },
        include: {
          product: {
            include: {
              images: { orderBy: { position: "asc" }, take: 1 },
              category: { select: { name: true } },
              brand: { select: { name: true } },
            },
          },
        },
      },
    },
  });

  const items = (wishlist?.items ?? []).filter(
    (i) => i.product.isActive && !i.product.deletedAt,
  );

  return (
    <div>
      <h1 className="display text-3xl font-semibold text-ink-900">Wishlist</h1>
      <p className="mt-1.5 text-sm text-ink-500">Items you&apos;ve saved for later.</p>

      <div className="mt-6">
        {items.length === 0 ? (
          <EmptyState
            icon={<Heart className="size-6" />}
            title="Your wishlist is empty"
            description="Tap the heart on any product to save it here."
            action={<Link href="/products" className={buttonVariants()}>Browse products</Link>}
          />
        ) : (
          <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 xl:grid-cols-4">
            {items.map(({ product }) => (
              <div key={product.id}>
                <ProductCard
                  product={{
                    id: product.id,
                    name: product.name,
                    slug: product.slug,
                    price: Number(product.price),
                    compareAtPrice: product.compareAtPrice ? Number(product.compareAtPrice) : null,
                    stockQuantity: product.stockQuantity,
                    requiresPrescription: product.requiresPrescription,
                    isFeatured: product.isFeatured,
                    isBestSeller: product.isBestSeller,
                    images: product.images,
                    category: product.category,
                    brand: product.brand,
                  }}
                />
                <WishlistRemoveButton productId={product.id} />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
