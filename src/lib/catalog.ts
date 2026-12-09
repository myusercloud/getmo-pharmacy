import "server-only";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { SORT_OPTIONS, type SortKey } from "@/lib/sort";

export { SORT_OPTIONS, type SortKey };

export type CatalogParams = {
  q?: string;
  category?: string;
  brand?: string;
  min?: number;
  max?: number;
  inStock?: boolean;
  sort?: SortKey;
  page?: number;
  perPage?: number;
};

function orderBy(sort: SortKey | undefined): Prisma.ProductOrderByWithRelationInput[] {
  switch (sort) {
    case "price-asc":
      return [{ price: "asc" }];
    case "price-desc":
      return [{ price: "desc" }];
    case "newest":
      return [{ createdAt: "desc" }];
    case "popular":
      return [{ isBestSeller: "desc" }, { createdAt: "desc" }];
    case "discount":
      return [{ compareAtPrice: "desc" }, { createdAt: "desc" }];
    case "featured":
    default:
      return [{ isFeatured: "desc" }, { createdAt: "desc" }];
  }
}

export async function queryProducts(params: CatalogParams) {
  const perPage = Math.min(Math.max(params.perPage ?? 12, 1), 48);
  const page = Math.max(params.page ?? 1, 1);

  const where: Prisma.ProductWhereInput = {
    isActive: true,
    deletedAt: null,
  };

  if (params.q) {
    where.OR = [
      { name: { contains: params.q, mode: "insensitive" } },
      { shortDescription: { contains: params.q, mode: "insensitive" } },
      { description: { contains: params.q, mode: "insensitive" } },
      { sku: { contains: params.q, mode: "insensitive" } },
    ];
  }

  if (params.category) {
    const category = await prisma.category.findUnique({
      where: { slug: params.category },
      select: { id: true, children: { select: { id: true } } },
    });
    if (category) {
      where.categoryId = {
        in: [category.id, ...category.children.map((c) => c.id)],
      };
    } else {
      where.categoryId = "__none__";
    }
  }

  if (params.brand) {
    where.brand = { slug: params.brand };
  }

  if (params.min !== undefined || params.max !== undefined) {
    where.price = {
      ...(params.min !== undefined ? { gte: params.min } : {}),
      ...(params.max !== undefined ? { lte: params.max } : {}),
    };
  }

  if (params.inStock) {
    where.stockQuantity = { gt: 0 };
  }

  const [products, total] = await Promise.all([
    prisma.product.findMany({
      where,
      include: {
        images: { orderBy: { position: "asc" }, take: 1 },
        category: { select: { name: true } },
        brand: { select: { name: true } },
      },
      orderBy: orderBy(params.sort),
      skip: (page - 1) * perPage,
      take: perPage,
    }),
    prisma.product.count({ where }),
  ]);

  return {
    products,
    total,
    page,
    perPage,
    totalPages: Math.max(1, Math.ceil(total / perPage)),
  };
}

export function parseCatalogParams(
  sp: Record<string, string | string[] | undefined>,
): CatalogParams {
  const one = (v: string | string[] | undefined) =>
    Array.isArray(v) ? v[0] : v;
  const num = (v: string | string[] | undefined) => {
    const n = Number(one(v));
    return Number.isFinite(n) && n >= 0 ? n : undefined;
  };
  const sortRaw = one(sp.sort);
  const sort = SORT_OPTIONS.some((s) => s.value === sortRaw)
    ? (sortRaw as SortKey)
    : "featured";
  return {
    q: one(sp.q)?.slice(0, 100),
    brand: one(sp.brand),
    min: num(sp.min),
    max: num(sp.max),
    inStock: one(sp.inStock) === "1",
    sort,
    page: Math.max(Number(one(sp.page)) || 1, 1),
  };
}

export async function getFilterFacets() {
  const [brands, categories] = await Promise.all([
    prisma.brand.findMany({
      where: { isActive: true, products: { some: { isActive: true } } },
      select: { name: true, slug: true },
      orderBy: { name: "asc" },
    }),
    prisma.category.findMany({
      where: { isActive: true },
      select: { id: true, name: true, slug: true },
      orderBy: { position: "asc" },
    }),
  ]);
  return { brands, categories };
}
