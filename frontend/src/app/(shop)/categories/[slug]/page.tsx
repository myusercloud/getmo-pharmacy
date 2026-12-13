import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PackageSearch } from "lucide-react";
import { prisma } from "@/lib/db";
import { queryProducts, parseCatalogParams, getFilterFacets } from "@/lib/catalog";
import { ProductCard } from "@/components/shop/product-card";
import { ProductFilters } from "@/components/shop/product-filters";
import { SortSelect } from "@/components/shop/sort-select";
import { Pagination } from "@/components/shop/pagination";
import { Breadcrumbs } from "@/components/shop/breadcrumbs";
import { EmptyState } from "@/components/ui/states";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const category = await prisma.category.findUnique({
    where: { slug },
    select: { name: true, description: true, seoTitle: true, seoDescription: true },
  });
  if (!category) return { title: "Category not found" };
  return {
    title: category.seoTitle || category.name,
    description:
      category.seoDescription ||
      category.description ||
      `Shop ${category.name} at Getmo Pharmacy, delivered across Kenya.`,
    alternates: { canonical: `/categories/${slug}` },
  };
}

export default async function CategoryPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { slug } = await params;
  const sp = await searchParams;
  const category = await prisma.category.findUnique({
    where: { slug },
    include: { children: { where: { isActive: true }, orderBy: { position: "asc" } } },
  });
  if (!category || !category.isActive) notFound();

  const parsed = parseCatalogParams(sp);
  const [result, facets] = await Promise.all([
    queryProducts({ ...parsed, category: slug }),
    getFilterFacets(),
  ]);

  return (
    <div className="container-page py-8">
      <Breadcrumbs
        items={[
          { label: "Shop", href: "/products" },
          { label: category.name },
        ]}
      />

      <div className="mt-4 rounded-2xl border border-ink-100 bg-white p-6 sm:p-8">
        <p className="eyebrow">Category</p>
        <h1 className="display mt-1.5 text-3xl font-semibold text-ink-900 sm:text-4xl">
          {category.name}
        </h1>
        {category.description && (
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-ink-500">
            {category.description}
          </p>
        )}
        {category.children.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2">
            {category.children.map((c) => (
              <a
                key={c.id}
                href={`/categories/${c.slug}`}
                className="rounded-full border border-ink-200 px-3 py-1 text-xs font-medium text-ink-600 hover:border-brand-300 hover:text-brand-700"
              >
                {c.name}
              </a>
            ))}
          </div>
        )}
      </div>

      <div className="mt-6 flex items-center justify-between">
        <p className="text-sm text-ink-500">
          {result.total} product{result.total === 1 ? "" : "s"}
        </p>
        <SortSelect basePath={`/categories/${slug}`} />
      </div>

      <div className="mt-5 flex flex-col gap-4 lg:flex-row lg:gap-8">
        <ProductFilters
          facets={facets}
          basePath={`/categories/${slug}`}
          lockedCategory={slug}
          total={result.total}
        />
        <div className="min-w-0 flex-1">
          {result.products.length === 0 ? (
            <EmptyState
              icon={<PackageSearch className="size-6" />}
              title="Nothing here yet"
              description="This category has no products matching your filters right now."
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
                basePath={`/categories/${slug}`}
                searchParams={{
                  brand: parsed.brand,
                  min: parsed.min !== undefined ? String(parsed.min) : undefined,
                  max: parsed.max !== undefined ? String(parsed.max) : undefined,
                  inStock: parsed.inStock ? "1" : undefined,
                  sort: parsed.sort,
                }}
              />
            </>
          )}
        </div>
      </div>
    </div>
  );
}
