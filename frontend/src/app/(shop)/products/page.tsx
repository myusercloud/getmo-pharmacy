import type { Metadata } from "next";
import { PackageSearch } from "lucide-react";
import { queryProducts, parseCatalogParams, getFilterFacets } from "@/lib/catalog";
import { ProductCard, type ProductCardData } from "@/components/shop/product-card";
import { ProductFilters } from "@/components/shop/product-filters";
import { SortSelect } from "@/components/shop/sort-select";
import { Pagination } from "@/components/shop/pagination";
import { Breadcrumbs } from "@/components/shop/breadcrumbs";
import { EmptyState } from "@/components/ui/states";

export const metadata: Metadata = {
  title: "Shop all medicines, vitamins & health products",
  description:
    "Browse the full Getmo Pharmacy catalogue — over-the-counter and prescription medicines, vitamins, skincare, baby care and medical equipment. Delivery across Kenya with M-Pesa checkout.",
  alternates: { canonical: "/products" },
};

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const params = parseCatalogParams(sp);
  const [result, facets] = await Promise.all([
    queryProducts({ ...params, category: undefined }),
    getFilterFacets(),
  ]);

  const cards = result.products.map(
    (p) =>
      ({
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
      }) satisfies ProductCardData,
  );

  return (
    <div className="container-page py-8">
      <Breadcrumbs items={[{ label: "Shop all" }]} />
      <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow">Catalogue</p>
          <h1 className="display mt-1 text-3xl font-semibold text-ink-900 sm:text-4xl">
            {params.q ? `Results for “${params.q}”` : "Shop all products"}
          </h1>
          <p className="mt-2 text-sm text-ink-500">
            {result.total} product{result.total === 1 ? "" : "s"} available
          </p>
        </div>
        <SortSelect basePath="/products" />
      </div>

      <div className="mt-7 flex flex-col gap-4 lg:flex-row lg:gap-8">
        <ProductFilters facets={facets} basePath="/products" total={result.total} />

        <div className="min-w-0 flex-1">
          {cards.length === 0 ? (
            <EmptyState
              icon={<PackageSearch className="size-6" />}
              title="No products match your filters"
              description="Try removing some filters or searching for a different product."
            />
          ) : (
            <>
              <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 xl:grid-cols-4">
                {cards.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>
              <Pagination
                page={result.page}
                totalPages={result.totalPages}
                basePath="/products"
                searchParams={{
                  q: params.q,
                  brand: params.brand,
                  min: params.min !== undefined ? String(params.min) : undefined,
                  max: params.max !== undefined ? String(params.max) : undefined,
                  inStock: params.inStock ? "1" : undefined,
                  sort: params.sort,
                }}
              />
            </>
          )}
        </div>
      </div>
    </div>
  );
}
