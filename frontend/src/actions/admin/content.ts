"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { prisma } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { blogSchema, settingsSchema } from "@/lib/validations";
import { recordAudit } from "@/lib/audit";

export type AdminState = { error?: string; success?: string } | null;

export async function saveBlogPostAction(
  _prev: AdminState,
  formData: FormData,
): Promise<AdminState> {
  const user = await requirePermission("content:write");
  const id = String(formData.get("id") || "");
  const raw = Object.fromEntries(formData);
  const parsed = blogSchema.safeParse({
    ...raw,
    isPublished: raw.isPublished === "on",
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Check the article." };
  }
  const d = parsed.data;

  const conflict = await prisma.blogPost.findFirst({
    where: { slug: d.slug, ...(id ? { id: { not: id } } : {}) },
  });
  if (conflict) return { error: "Another article uses this slug." };

  if (id) {
    await prisma.blogPost.update({
      where: { id },
      data: {
        title: d.title,
        slug: d.slug,
        excerpt: d.excerpt,
        content: d.content,
        coverImage: d.coverImage || null,
        author: d.author,
        isPublished: d.isPublished ?? false,
        publishedAt: d.isPublished ? new Date() : null,
        seoTitle: d.seoTitle || null,
        seoDescription: d.seoDescription || null,
      },
    });
  } else {
    await prisma.blogPost.create({
      data: {
        title: d.title,
        slug: d.slug,
        excerpt: d.excerpt,
        content: d.content,
        coverImage: d.coverImage || null,
        author: d.author,
        isPublished: d.isPublished ?? false,
        publishedAt: d.isPublished ? new Date() : null,
        seoTitle: d.seoTitle || null,
        seoDescription: d.seoDescription || null,
      },
    });
  }
  await recordAudit({
    actorId: user.id,
    action: id ? "blog.update" : "blog.create",
    entity: "BlogPost",
    entityId: id || null,
    metadata: { slug: d.slug },
  });
  revalidateTag("home");
  revalidatePath("/admin/content");
  revalidatePath("/blog");
  revalidatePath(`/blog/${d.slug}`);
  return { success: "Article saved." };
}

export async function toggleBlogPublishAction(id: string) {
  const user = await requirePermission("content:write");
  const post = await prisma.blogPost.findUnique({ where: { id } });
  if (!post) return { ok: false, message: "Article not found." };
  const publish = !post.isPublished;
  await prisma.blogPost.update({
    where: { id },
    data: { isPublished: publish, publishedAt: publish ? new Date() : null },
  });
  await recordAudit({
    actorId: user.id,
    action: "blog.toggle",
    entity: "BlogPost",
    entityId: id,
  });
  revalidateTag("home");
  revalidatePath("/admin/content");
  revalidatePath("/blog");
  return { ok: true, message: publish ? "Article published." : "Article unpublished." };
}

export async function updateSettingsAction(
  _prev: AdminState,
  formData: FormData,
): Promise<AdminState> {
  const user = await requirePermission("settings:manage");
  const parsed = settingsSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Check the settings." };
  }
  const d = parsed.data;
  const entries: [string, unknown][] = [
    ["whatsapp", d.whatsapp],
    ["supportPhone", d.supportPhone],
    ["supportEmail", d.supportEmail],
    ["announcement", d.announcement],
    ["deliveryFee", d.deliveryFee],
    ["freeDeliveryThreshold", d.freeDeliveryThreshold],
  ];
  for (const [key, value] of entries) {
    if (value === undefined || value === "") continue;
    await prisma.siteSetting.upsert({
      where: { key },
      update: { value: value as object },
      create: { key, value: value as object },
    });
  }
  await recordAudit({
    actorId: user.id,
    action: "settings.update",
    entity: "SiteSetting",
  });
  revalidateTag("site-settings");
  revalidatePath("/admin/settings");
  revalidatePath("/", "layout");
  return { success: "Settings saved." };
}

export async function moderateReviewAction(reviewId: string, approve: boolean) {
  const user = await requirePermission("content:write");
  await prisma.review.update({
    where: { id: reviewId },
    data: { isApproved: approve },
  });
  await recordAudit({
    actorId: user.id,
    action: approve ? "review.approve" : "review.reject",
    entity: "Review",
    entityId: reviewId,
  });
  revalidateTag("home");
  revalidatePath("/admin/reviews");
  revalidatePath("/");
  return { ok: true, message: approve ? "Review approved." : "Review hidden." };
}
