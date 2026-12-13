import type { Metadata } from "next";
import { SearchX } from "lucide-react";
import { queryProducts, parseCatalogParams, getFilterFacets } from "@/lib/catalog";
import { ProductCard } from "@/components/shop/product-card";
import { ProductFilters } from "@/components/shop/product-filters";
import { SortSelect } from "@/components/shop/sort-select";
import { Pagination } from "@/components/shop/pagination";
import { Breadcrumbs } from "@/components/shop/breadcrumbs";
import { EmptyState } from "@/components/ui/states";

export const metadata: Metadata = {
  title: "Search products",
  robots: { index: false, follow: true },
};

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const params = parseCatalogParams(sp);
  const [result, facets] = await Promise.all([
    queryProducts(params),
    getFilterFacets(),
  ]);
  const q = params.q ?? "";

  return (
    <div className="container-page py-8">
      <Breadcrumbs items={[{ label: "Search" }]} />
      <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow">Search</p>
          <h1 className="display mt-1 text-3xl font-semibold text-ink-900 sm:text-4xl">
            {q ? `Results for “${q}”` : "Search our pharmacy"}
          </h1>
          <p className="mt-2 text-sm text-ink-500">
            {result.total} matching product{result.total === 1 ? "" : "s"}
          </p>
        </div>
        <SortSelect basePath="/search" />
      </div>

      <div className="mt-7 flex flex-col gap-4 lg:flex-row lg:gap-8">
        <ProductFilters facets={facets} basePath="/search" total={result.total} />
        <div className="min-w-0 flex-1">
          {result.products.length === 0 ? (
            <EmptyState
              icon={<SearchX className="size-6" />}
              title={q ? `No results for “${q}”` : "Start searching"}
              description="Try a different medicine, brand or category name. Our pharmacist team is also available on WhatsApp."
            />
          ) : (
            <>
              <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 xl:grid-cols-4">
                {result.products.map((p) => (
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
              <Pagination
                page={result.page}
                totalPages={result.totalPages}
                basePath="/search"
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
