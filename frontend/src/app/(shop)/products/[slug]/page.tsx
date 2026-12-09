import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  AlertCircle,
  Check,
  Clock,
  Lock,
  ShieldCheck,
  Truck,
  Upload,
} from "lucide-react";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { formatKES } from "@/lib/money";
import { siteConfig } from "@/lib/site";
import { Badge } from "@/components/ui/badge";
import { Rating } from "@/components/ui/rating";
import { Breadcrumbs } from "@/components/shop/breadcrumbs";
import { ProductGallery } from "@/components/shop/product-gallery";
import { AddToCartButton } from "@/components/shop/add-to-cart";
import { WishlistButton } from "@/components/shop/wishlist-button";
import { ProductCard } from "@/components/shop/product-card";
import { ReviewForm } from "@/components/shop/review-form";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await prisma.product.findUnique({
    where: { slug },
    include: { images: { orderBy: { position: "asc" }, take: 1 } },
  });
  if (!product) return { title: "Product not found" };
  const title = product.seoTitle || product.name;
  const description =
    product.seoDescription ||
    product.shortDescription ||
    `${product.name} available at Getmo Homecare Kenya.`;
  return {
    title,
    description,
    alternates: { canonical: `/products/${slug}` },
    openGraph: {
      title,
      description,
      type: "website",
      images: product.images[0]?.url ? [product.images[0].url] : undefined,
    },
  };
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await prisma.product.findFirst({
    where: { slug, isActive: true, deletedAt: null },
    include: {
      images: { orderBy: { position: "asc" } },
      category: { select: { id: true, name: true, slug: true } },
      brand: { select: { name: true, slug: true } },
      reviews: {
        where: { isApproved: true },
        orderBy: { createdAt: "desc" },
        take: 8,
      },
    },
  });
  if (!product) notFound();

  const [related, user] = await Promise.all([
    prisma.product.findMany({
      where: {
        isActive: true,
        deletedAt: null,
        categoryId: product.categoryId,
        id: { not: product.id },
      },
      include: {
        images: { orderBy: { position: "asc" }, take: 1 },
        category: { select: { name: true } },
        brand: { select: { name: true } },
      },
      take: 4,
    }),
    getCurrentUser(),
  ]);

  const wishlistItem = user
    ? await prisma.wishlistItem.findFirst({
        where: { productId: product.id, wishlist: { userId: user.id } },
        select: { id: true },
      })
    : null;

  const price = Number(product.price);
  const compareAt = product.compareAtPrice ? Number(product.compareAtPrice) : null;
  const discount =
    compareAt && compareAt > price
      ? Math.round(((compareAt - price) / compareAt) * 100)
      : 0;
  const avgRating =
    product.reviews.length > 0
      ? product.reviews.reduce((s, r) => s + r.rating, 0) / product.reviews.length
      : 0;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    image: product.images.map((i) => i.url),
    description: product.shortDescription || product.description,
    sku: product.sku,
    brand: product.brand ? { "@type": "Brand", name: product.brand.name } : undefined,
    category: product.category.name,
    offers: {
      "@type": "Offer",
      url: `${siteConfig.url}/products/${product.slug}`,
      priceCurrency: "KES",
      price: price.toFixed(2),
      availability:
        product.stockQuantity > 0
          ? "https://schema.org/InStock"
          : "https://schema.org/OutOfStock",
      itemCondition: "https://schema.org/NewCondition",
    },
    ...(avgRating > 0
      ? {
          aggregateRating: {
            "@type": "AggregateRating",
            ratingValue: avgRating.toFixed(1),
            reviewCount: product.reviews.length,
          },
        }
      : {}),
  };

  return (
    <div className="container-page py-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Breadcrumbs
        items={[
          { label: "Shop", href: "/products" },
          { label: product.category.name, href: `/categories/${product.category.slug}` },
          { label: product.name },
        ]}
      />

      <div className="mt-5 grid gap-8 lg:grid-cols-2">
        <div className="lg:sticky lg:top-32 lg:self-start">
          <ProductGallery images={product.images} name={product.name} />
        </div>

        <div>
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href={`/categories/${product.category.slug}`}
              className="text-xs font-semibold uppercase tracking-wide text-brand-600 hover:underline"
            >
              {product.category.name}
            </Link>
            {product.requiresPrescription && (
              <Badge variant="brand">Prescription only</Badge>
            )}
            {product.isBestSeller && <Badge variant="accent">Best seller</Badge>}
          </div>

          <h1 className="display mt-2 text-3xl font-semibold leading-tight text-ink-900 sm:text-4xl">
            {product.name}
          </h1>
          {product.brand && (
            <p className="mt-2 text-sm text-ink-500">
              Brand: <span className="font-medium text-ink-700">{product.brand.name}</span>
            </p>
          )}
          {product.reviews.length > 0 && (
            <Rating value={avgRating} count={product.reviews.length} className="mt-3" />
          )}

          <div className="mt-5 flex flex-wrap items-end gap-3">
            <span className="text-3xl font-bold text-ink-900">{formatKES(price)}</span>
            {compareAt && compareAt > price && (
              <>
                <span className="text-lg text-ink-400 line-through">
                  {formatKES(compareAt)}
                </span>
                <Badge variant="danger">Save {discount}%</Badge>
              </>
            )}
          </div>

          <div className="mt-3">
            {product.stockQuantity > 0 ? (
              product.stockQuantity <= 8 ? (
                <p className="flex items-center gap-1.5 text-sm font-medium text-amber-600">
                  <AlertCircle className="size-4" /> Low stock — only {product.stockQuantity} left
                </p>
              ) : (
                <p className="flex items-center gap-1.5 text-sm font-medium text-emerald-600">
                  <Check className="size-4" /> In stock &amp; ready to dispatch
                </p>
              )
            ) : (
              <p className="flex items-center gap-1.5 text-sm font-medium text-red-600">
                <AlertCircle className="size-4" /> Out of stock
              </p>
            )}
          </div>

          {product.shortDescription && (
            <p className="mt-4 text-sm leading-relaxed text-ink-600">
              {product.shortDescription}
            </p>
          )}

          {product.requiresPrescription && (
            <div className="mt-5 rounded-lg border border-amber-200 bg-amber-50 p-4">
              <p className="flex items-start gap-2 text-sm font-medium text-amber-800">
                <Lock className="mt-0.5 size-4 shrink-0" />
                This is a prescription-only medicine.
              </p>
              <p className="mt-1.5 pl-6 text-xs leading-relaxed text-amber-700">
                It is dispensed only after our licensed pharmacist verifies a valid
                prescription. Upload your prescription and await approval before
                ordering.
              </p>
              <Link
                href={`/prescriptions/upload?product=${product.slug}`}
                className="mt-3 ml-6 inline-flex items-center gap-1.5 text-xs font-semibold text-amber-900 underline"
              >
                <Upload className="size-3.5" /> Upload prescription
              </Link>
            </div>
          )}

          <div className="mt-6">
            <AddToCartButton
              productId={product.id}
              stock={product.stockQuantity}
              requiresPrescription={product.requiresPrescription}
            />
          </div>

          <div className="mt-3">
            <WishlistButton
              productId={product.id}
              initialActive={!!wishlistItem}
              label="Save to wishlist"
              className="inline-block"
            />
          </div>

          <div className="mt-6 grid grid-cols-3 gap-3 rounded-xl border border-ink-100 bg-white p-4 text-center">
            {[
              { icon: Truck, label: "Nationwide delivery" },
              { icon: ShieldCheck, label: "Genuine products" },
              { icon: Clock, label: "Same-day dispatch" },
            ].map((f) => (
              <div key={f.label} className="flex flex-col items-center gap-1.5">
                <f.icon className="size-5 text-brand-600" />
                <span className="text-[11px] font-medium text-ink-600">{f.label}</span>
              </div>
            ))}
          </div>

          <div className="mt-6 divide-y divide-ink-100 border-y border-ink-100">
            <details open className="group py-3">
              <summary className="cursor-pointer text-sm font-semibold text-ink-900">
                Product description
              </summary>
              <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-ink-600">
                {product.description}
              </p>
            </details>
            {product.ingredients && (
              <details className="group py-3">
                <summary className="cursor-pointer text-sm font-semibold text-ink-900">
                  Ingredients / composition
                </summary>
                <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-ink-600">
                  {product.ingredients}
                </p>
              </details>
            )}
            {product.usage && (
              <details className="group py-3">
                <summary className="cursor-pointer text-sm font-semibold text-ink-900">
                  Usage information
                </summary>
                <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-ink-600">
                  {product.usage}
                </p>
              </details>
            )}
            <details className="group py-3">
              <summary className="cursor-pointer text-sm font-semibold text-ink-900">
                Delivery &amp; returns
              </summary>
              <p className="mt-2 text-sm leading-relaxed text-ink-600">
                Same-day dispatch within Nairobi for orders placed before 3pm.
                Countrywide courier takes 1–2 business days. Unopened, non-medicine
                items may be returned within 7 days. For safety and regulatory
                reasons, medicines cannot be returned once dispensed.
              </p>
            </details>
          </div>

          <p className="mt-4 text-[11px] leading-relaxed text-ink-400">
            Always read the label. Keep out of reach of children. If symptoms
            persist or you are unsure whether a product is right for you, consult a
            pharmacist or doctor.
          </p>
        </div>
      </div>

      {/* REVIEWS */}
      <section className="mt-14 border-t border-ink-100 pt-10">
        <div className="grid gap-8 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <h2 className="display text-2xl font-semibold text-ink-900">
              Customer reviews
            </h2>
            {product.reviews.length === 0 ? (
              <p className="mt-2 text-sm text-ink-500">
                No reviews yet. Be the first to share your experience.
              </p>
            ) : (
              <ul className="mt-5 space-y-4">
                {product.reviews.map((r) => (
                  <li key={r.id} className="rounded-xl border border-ink-100 bg-white p-4">
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-sm font-semibold text-ink-900">{r.name}</span>
                      <Rating value={r.rating} size={13} />
                    </div>
                    {r.title && (
                      <p className="mt-1.5 text-sm font-medium text-ink-800">{r.title}</p>
                    )}
                    {r.body && (
                      <p className="mt-1 text-sm leading-relaxed text-ink-600">{r.body}</p>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>
          <div className="rounded-xl border border-ink-100 bg-white p-5">
            <h3 className="text-sm font-semibold text-ink-900">Write a review</h3>
            <div className="mt-3">
              <ReviewForm
                productId={product.id}
                defaultName={user?.name}
                signedIn={!!user}
              />
            </div>
          </div>
        </div>
      </section>

      {related.length > 0 && (
        <section className="mt-14">
          <h2 className="display text-2xl font-semibold text-ink-900">
            You may also need
          </h2>
          <div className="mt-5 grid grid-cols-2 gap-3.5 sm:grid-cols-4">
            {related.map((p) => (
              <ProductCard
                key={p.id}
                product={{
                  id: p.id,
                  name: p.name,
                  slug: p.slug,
                  price: Number(p.price),
                  compareAtPrice: p.compareAtPrice ? Number(p.compareAtPrice) : null,
                  stockQuantity: p.stockQuantity,
                  requiresPrescription: p.requiresPrescription,
                  isFeatured: p.isFeatured,
                  isBestSeller: p.isBestSeller,
                  images: p.images,
                  category: p.category,
                  brand: p.brand,
                }}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
