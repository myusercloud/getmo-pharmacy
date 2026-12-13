import Link from "next/link";
import Image from "next/image";
import { Pill, Sparkles } from "lucide-react";
import { formatKES } from "@/lib/money";
import { Badge } from "@/components/ui/badge";
import { AddToCartButton } from "@/components/shop/add-to-cart";
import { WishlistButton } from "@/components/shop/wishlist-button";
import { cn } from "@/lib/utils";

export type ProductCardData = {
  id: string;
  name: string;
  slug: string;
  price: string | number;
  compareAtPrice?: string | number | null;
  stockQuantity: number;
  requiresPrescription: boolean;
  isFeatured?: boolean;
  isBestSeller?: boolean;
  images?: { url: string; alt?: string | null }[];
  category?: { name: string } | null;
  brand?: { name: string } | null;
};

export function ProductCard({
  product,
  className,
}: {
  product: ProductCardData;
  className?: string;
}) {
  const price = Number(product.price);
  const compareAt = product.compareAtPrice
    ? Number(product.compareAtPrice)
    : null;
  const discount =
    compareAt && compareAt > price
      ? Math.round(((compareAt - price) / compareAt) * 100)
      : 0;
  const image = product.images?.[0];
  const outOfStock = product.stockQuantity <= 0;

  return (
    <div
      className={cn(
        "group relative flex flex-col overflow-hidden rounded-2xl border border-ink-100 bg-white transition-all duration-300 hover:-translate-y-1 hover:border-brand-200 hover:shadow-lift",
        className,
      )}
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-gradient-to-br from-cream-100 to-brand-50/60">
        <Link
          href={`/products/${product.slug}`}
          className="absolute inset-0 block"
          aria-label={product.name}
        >
          {image ? (
            <Image
              src={image.url}
              alt={image.alt || product.name}
              fill
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
              className="object-cover transition-transform duration-700 group-hover:scale-[1.06]"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-ink-300">
              <Pill className="size-10" />
            </div>
          )}
        </Link>

        <div className="pointer-events-none absolute left-2.5 top-2.5 flex flex-col items-start gap-1.5">
          {discount > 0 && <Badge variant="danger">-{discount}%</Badge>}
          {product.requiresPrescription && (
            <Badge variant="brand">Rx required</Badge>
          )}
          {product.isBestSeller && !product.requiresPrescription && (
            <Badge variant="accent">Best seller</Badge>
          )}
        </div>

        <div className="absolute right-2.5 top-2.5 z-10">
          <WishlistButton productId={product.id} />
        </div>

        {outOfStock && (
          <div className="absolute inset-0 flex items-center justify-center bg-white/65 backdrop-blur-[1px]">
            <span className="rounded-full bg-ink-900 px-3 py-1 text-xs font-semibold text-white">
              Out of stock
            </span>
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="mb-1.5 flex items-center gap-1.5 text-[11px] font-medium text-ink-400">
          {product.category?.name && (
            <span className="truncate">{product.category.name}</span>
          )}
          {product.isFeatured && (
            <Sparkles className="size-3 text-accent-500" aria-label="Featured" />
          )}
        </div>

        <Link
          href={`/products/${product.slug}`}
          className="line-clamp-2 text-sm font-semibold leading-snug text-ink-900 transition-colors hover:text-brand-700"
        >
          {product.name}
        </Link>

        {product.brand?.name && (
          <p className="mt-1 text-xs text-ink-400">{product.brand.name}</p>
        )}

        <div className="mt-auto flex items-end justify-between gap-2 pt-4">
          <div>
            <p className="text-base font-bold tracking-tight text-ink-900">
              {formatKES(price)}
            </p>
            {compareAt && compareAt > price && (
              <p className="text-xs text-ink-400 line-through">
                {formatKES(compareAt)}
              </p>
            )}
            {product.stockQuantity > 0 && product.stockQuantity <= 8 && (
              <p className="mt-0.5 text-[11px] font-medium text-amber-600">
                Only {product.stockQuantity} left
              </p>
            )}
          </div>
          <AddToCartButton
            productId={product.id}
            stock={product.stockQuantity}
            variant="compact"
          />
        </div>
      </div>
    </div>
  );
}
