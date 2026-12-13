import Link from "next/link";
import { prisma } from "@/lib/db";
import { formatDate } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { PageHeader, TableShell, Th, Td } from "@/components/admin/ui";
import { BlogForm } from "@/components/admin/admin-forms";
import { BlogPublishToggle } from "@/components/admin/admin-controls";

export const dynamic = "force-dynamic";

export default async function ContentPage({
  searchParams,
}: {
  searchParams: Promise<{ edit?: string }>;
}) {
  const { edit } = await searchParams;
  const [posts, editing] = await Promise.all([
    prisma.blogPost.findMany({ orderBy: { createdAt: "desc" } }),
    edit ? prisma.blogPost.findUnique({ where: { id: edit } }) : Promise.resolve(null),
  ]);

  return (
    <div>
      <PageHeader
        title="Content & blog"
        description="Publish health articles to build trust and organic search traffic."
        actions={<Link href="/blog" className="rounded-lg border border-ink-200 px-3 py-2 text-xs font-semibold text-ink-700 hover:bg-cream-100">View blog</Link>}
      />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <TableShell>
            <thead className="border-b border-ink-100 bg-cream-50">
              <tr><Th>Title</Th><Th>Status</Th><Th>Published</Th><Th className="text-right">Actions</Th></tr>
            </thead>
            <tbody className="divide-y divide-ink-100">
              {posts.map((p) => (
                <tr key={p.id}>
                  <Td>
                    <span className="block max-w-72 truncate font-medium text-ink-900">{p.title}</span>
                    <span className="text-[11px] text-ink-400">/{p.slug}</span>
                  </Td>
                  <Td>{p.isPublished ? <Badge variant="success">Published</Badge> : <Badge variant="default">Draft</Badge>}</Td>
                  <Td className="text-xs text-ink-400">{p.publishedAt ? formatDate(p.publishedAt) : "—"}</Td>
                  <Td>
                    <div className="flex items-center justify-end gap-2">
                      <Link href={`/admin/content?edit=${p.id}`} className="rounded-md border border-ink-200 px-2.5 py-1 text-xs font-medium text-ink-600 hover:bg-cream-100">Edit</Link>
                      <BlogPublishToggle id={p.id} isPublished={p.isPublished} />
                    </div>
                  </Td>
                </tr>
              ))}
              {posts.length === 0 && <tr><Td className="py-10 text-center text-ink-500">No articles yet.</Td></tr>}
            </tbody>
          </TableShell>
        </div>

        <section className="rounded-xl border border-ink-100 bg-white p-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-ink-900">{editing ? "Edit article" : "New article"}</h2>
            {editing && <Link href="/admin/content" className="text-xs font-medium text-ink-500 hover:underline">Cancel</Link>}
          </div>
          <BlogForm
            key={editing?.id ?? "new"}
            initial={
              editing
                ? {
                    id: editing.id,
                    title: editing.title,
                    slug: editing.slug,
                    excerpt: editing.excerpt,
                    content: editing.content,
                    coverImage: editing.coverImage,
                    author: editing.author,
                    isPublished: editing.isPublished,
                    seoTitle: editing.seoTitle,
                    seoDescription: editing.seoDescription,
                  }
                : undefined
            }
          />
        </section>
      </div>
    </div>
  );
}
