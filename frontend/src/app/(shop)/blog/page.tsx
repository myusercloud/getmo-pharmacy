import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { Leaf } from "lucide-react";
import { prisma } from "@/lib/db";
import { formatDate } from "@/lib/utils";
import { Breadcrumbs } from "@/components/shop/breadcrumbs";

export const metadata: Metadata = {
  title: "Health hub — practical health & wellness reads",
  description:
    "Evidence-informed articles on medicines, prescriptions, pharmacy care and everyday wellbeing from Getmo Pharmacy pharmacists.",
  alternates: { canonical: "/blog" },
};

export const revalidate = 300;

export default async function BlogPage() {
  const posts = await prisma.blogPost.findMany({
    where: { isPublished: true },
    orderBy: { publishedAt: "desc" },
  });

  return (
    <div className="container-page py-8">
      <Breadcrumbs items={[{ label: "Health hub" }]} />
      <div className="mt-4 max-w-2xl">
        <p className="eyebrow">Health hub</p>
        <h1 className="display mt-1.5 text-3xl font-semibold text-ink-900 sm:text-4xl">
          Practical health reads
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-ink-500">
          Clear, practical information on medicines, prescriptions and caring for
          your health at home. For personal advice, speak to our pharmacists.
        </p>
      </div>

      <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {posts.map((p) => (
          <Link
            key={p.id}
            href={`/blog/${p.slug}`}
            className="group overflow-hidden rounded-xl border border-ink-100 bg-white transition hover:shadow-soft"
          >
            <div className="relative aspect-[16/9] overflow-hidden bg-cream-100">
              {p.coverImage ? (
                <Image src={p.coverImage} alt="" fill sizes="(max-width: 768px) 100vw, 33vw" className="object-cover transition group-hover:scale-105" />
              ) : (
                <div className="flex h-full items-center justify-center text-brand-200">
                  <Leaf className="size-10" />
                </div>
              )}
            </div>
            <div className="p-5">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-brand-600">
                {p.author} · {p.publishedAt ? formatDate(p.publishedAt, { dateStyle: "medium" }) : ""}
              </p>
              <h2 className="mt-1.5 line-clamp-2 text-base font-semibold text-ink-900 group-hover:text-brand-800">
                {p.title}
              </h2>
              <p className="mt-1.5 line-clamp-3 text-sm leading-relaxed text-ink-500">
                {p.excerpt}
              </p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
