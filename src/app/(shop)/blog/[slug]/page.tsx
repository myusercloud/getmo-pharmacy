import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { formatDate } from "@/lib/utils";
import { siteConfig } from "@/lib/site";
import { Breadcrumbs } from "@/components/shop/breadcrumbs";
import { Markdown } from "@/components/blog/markdown";

export const revalidate = 300;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await prisma.blogPost.findUnique({ where: { slug } });
  if (!post) return { title: "Article not found" };
  return {
    title: post.seoTitle || post.title,
    description: post.seoDescription || post.excerpt,
    alternates: { canonical: `/blog/${slug}` },
    openGraph: {
      type: "article",
      title: post.title,
      description: post.excerpt,
      images: post.coverImage ? [post.coverImage] : undefined,
      publishedTime: post.publishedAt?.toISOString(),
    },
  };
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = await prisma.blogPost.findFirst({
    where: { slug, isPublished: true },
  });
  if (!post) notFound();

  const related = await prisma.blogPost.findMany({
    where: { isPublished: true, slug: { not: slug } },
    orderBy: { publishedAt: "desc" },
    take: 2,
    select: { title: true, slug: true, excerpt: true },
  });

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    description: post.excerpt,
    author: { "@type": "Organization", name: post.author },
    publisher: { "@type": "Organization", name: siteConfig.name },
    datePublished: post.publishedAt?.toISOString(),
    image: post.coverImage ?? undefined,
  };

  return (
    <div className="container-page py-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Breadcrumbs items={[{ label: "Health hub", href: "/blog" }, { label: post.title }]} />
      <article className="mx-auto mt-5 max-w-2xl">
        <p className="eyebrow">{post.author}</p>
        <h1 className="display mt-1.5 text-3xl font-semibold leading-tight text-ink-900 sm:text-4xl">
          {post.title}
        </h1>
        <p className="mt-2 text-xs text-ink-400">
          {post.publishedAt ? formatDate(post.publishedAt, { dateStyle: "long" }) : ""}
        </p>
        {post.coverImage && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={post.coverImage} alt="" className="mt-6 aspect-[16/9] w-full rounded-xl object-cover" />
        )}
        <div className="mt-6">
          <Markdown content={post.content} />
        </div>
        <div className="mt-10 rounded-xl border border-ink-100 bg-cream-50 p-4 text-xs leading-relaxed text-ink-500">
          This article is for general health education and is not a substitute for
          individual medical advice. Always speak to a qualified healthcare
          professional about your specific circumstances.
        </div>
      </article>

      {related.length > 0 && (
        <div className="mx-auto mt-12 max-w-2xl">
          <h2 className="text-sm font-semibold text-ink-900">Read next</h2>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {related.map((r) => (
              <Link key={r.slug} href={`/blog/${r.slug}`} className="rounded-xl border border-ink-100 bg-white p-4 hover:border-brand-200">
                <p className="text-sm font-semibold text-ink-900">{r.title}</p>
                <p className="mt-1 line-clamp-2 text-xs text-ink-500">{r.excerpt}</p>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
