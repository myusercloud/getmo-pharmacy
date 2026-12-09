import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { prisma } from "@/lib/db";
import { PageHeader } from "@/components/admin/ui";
import { ProductForm } from "@/components/admin/product-form";
import { updateProductAction } from "@/actions/admin/products";

export const dynamic = "force-dynamic";

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [product, categories, brands] = await Promise.all([
    prisma.product.findUnique({
      where: { id },
      include: { images: { orderBy: { position: "asc" } } },
    }),
    prisma.category.findMany({ where: { isActive: true }, orderBy: { position: "asc" }, select: { id: true, name: true } }),
    prisma.brand.findMany({ where: { isActive: true }, orderBy: { name: "asc" }, select: { id: true, name: true } }),
  ]);
  if (!product) notFound();

  return (
    <div className="max-w-4xl">
      <Link href="/admin/products" className="mb-3 inline-flex items-center gap-1 text-xs font-medium text-ink-500 hover:text-ink-800">
        <ArrowLeft className="size-3.5" /> Back to products
      </Link>
      <PageHeader title="Edit product" description={product.name} />
      <ProductForm
        action={updateProductAction}
        categories={categories}
        brands={brands}
        initial={{
          id: product.id,
          name: product.name,
          slug: product.slug,
          sku: product.sku,
          shortDescription: product.shortDescription,
          description: product.description,
          ingredients: product.ingredients,
          usage: product.usage,
          price: String(product.price),
          compareAtPrice: product.compareAtPrice ? String(product.compareAtPrice) : null,
          stockQuantity: product.stockQuantity,
          lowStockThreshold: product.lowStockThreshold,
          categoryId: product.categoryId,
          brandId: product.brandId,
          requiresPrescription: product.requiresPrescription,
          isActive: product.isActive,
          isFeatured: product.isFeatured,
          isBestSeller: product.isBestSeller,
          seoTitle: product.seoTitle,
          seoDescription: product.seoDescription,
          imageUrls: product.images.map((i) => i.url).join("\n"),
        }}
      />
    </div>
  );
}
