"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { reviewSchema } from "@/lib/validations";

export type ReviewState = { error?: string; success?: string } | null;

export async function submitReviewAction(
  _prev: ReviewState,
  formData: FormData,
): Promise<ReviewState> {
  const user = await getCurrentUser();
  if (!user) return { error: "Please sign in to leave a review." };
  const parsed = reviewSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Check your review." };
  }
  const product = await prisma.product.findFirst({
    where: { id: parsed.data.productId, isActive: true, deletedAt: null },
    select: { id: true, slug: true },
  });
  if (!product) return { error: "Product not found." };

  const already = await prisma.review.findFirst({
    where: { productId: product.id, userId: user.id },
  });
  if (already) {
    return { error: "You have already reviewed this product." };
  }

  await prisma.review.create({
    data: {
      productId: product.id,
      userId: user.id,
      name: parsed.data.name,
      rating: parsed.data.rating,
      title: parsed.data.title || null,
      body: parsed.data.body || null,
      isApproved: false,
    },
  });

  revalidatePath(`/products/${product.slug}`);
  revalidatePath("/admin/reviews");
  return {
    success: "Thank you. Your review has been submitted for moderation.",
  };
}
