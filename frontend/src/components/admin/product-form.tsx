"use client";

import { useActionState, useState } from "react";
import { Loader2, Upload } from "lucide-react";
import type { AdminState } from "@/actions/admin/products";

const input =
  "h-10 w-full rounded-lg border border-ink-200 px-3 text-sm focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-500/20";
const label = "mb-1.5 block text-xs font-medium text-ink-700";

type Category = { id: string; name: string };
type Brand = { id: string; name: string };

export function ProductForm({
  action,
  categories,
  brands,
  initial,
}: {
  action: (prev: AdminState, formData: FormData) => Promise<AdminState>;
  categories: Category[];
  brands: Brand[];
  initial?: {
    id?: string;
    name?: string;
    slug?: string;
    sku?: string;
    shortDescription?: string | null;
    description?: string;
    ingredients?: string | null;
    usage?: string | null;
    price?: string;
    compareAtPrice?: string | null;
    stockQuantity?: number;
    lowStockThreshold?: number;
    categoryId?: string;
    brandId?: string | null;
    requiresPrescription?: boolean;
    isActive?: boolean;
    isFeatured?: boolean;
    isBestSeller?: boolean;
    seoTitle?: string | null;
    seoDescription?: string | null;
    imageUrls?: string;
  };
}) {
  const [state, formAction, pending] = useActionState<AdminState, FormData>(
    action,
    null,
  );
  const [images, setImages] = useState(initial?.imageUrls ?? "");
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  async function upload(file: File) {
    setUploading(true);
    setUploadError(null);
    try {
      const fd = new FormData();
      fd.set("file", file);
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Upload failed");
      setImages((prev) => (prev ? `${prev}\n${data.url}` : data.url));
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  }

  return (
    <form action={formAction} className="space-y-5">
      {initial?.id && <input type="hidden" name="id" value={initial.id} />}
      {state?.error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{state.error}</div>
      )}
      {state?.success && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700">{state.success}</div>
      )}

      <section className="rounded-xl border border-ink-100 bg-white p-5">
        <h2 className="mb-4 text-sm font-semibold text-ink-900">Basic information</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label htmlFor="name" className={label}>Product name</label>
            <input id="name" name="name" required defaultValue={initial?.name} className={input} />
          </div>
          <div>
            <label htmlFor="slug" className={label}>URL slug</label>
            <input id="slug" name="slug" required defaultValue={initial?.slug} className={input} />
          </div>
          <div>
            <label htmlFor="sku" className={label}>SKU</label>
            <input id="sku" name="sku" required defaultValue={initial?.sku} className={input} />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="shortDescription" className={label}>Short description</label>
            <input id="shortDescription" name="shortDescription" defaultValue={initial?.shortDescription ?? ""} className={input} />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="description" className={label}>Full description</label>
            <textarea id="description" name="description" required rows={5} defaultValue={initial?.description} className="w-full rounded-lg border border-ink-200 px-3 py-2 text-sm" />
          </div>
          <div>
            <label htmlFor="ingredients" className={label}>Ingredients / composition</label>
            <textarea id="ingredients" name="ingredients" rows={3} defaultValue={initial?.ingredients ?? ""} className="w-full rounded-lg border border-ink-200 px-3 py-2 text-sm" />
          </div>
          <div>
            <label htmlFor="usage" className={label}>Usage information</label>
            <textarea id="usage" name="usage" rows={3} defaultValue={initial?.usage ?? ""} className="w-full rounded-lg border border-ink-200 px-3 py-2 text-sm" />
          </div>
        </div>
      </section>

      <section className="rounded-xl border border-ink-100 bg-white p-5">
        <h2 className="mb-4 text-sm font-semibold text-ink-900">Pricing & availability</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label htmlFor="price" className={label}>Price (KES)</label>
            <input id="price" name="price" type="number" step="0.01" min="0" required defaultValue={initial?.price} className={input} />
          </div>
          <div>
            <label htmlFor="compareAtPrice" className={label}>Compare-at price</label>
            <input id="compareAtPrice" name="compareAtPrice" type="number" step="0.01" min="0" defaultValue={initial?.compareAtPrice ?? ""} className={input} />
          </div>
          <div>
            <label htmlFor="stockQuantity" className={label}>Stock quantity</label>
            <input id="stockQuantity" name="stockQuantity" type="number" min="0" required defaultValue={initial?.stockQuantity ?? 0} className={input} disabled={!!initial?.id} />
            {initial?.id && <p className="mt-1 text-[11px] text-ink-400">Adjust stock from the Inventory screen.</p>}
            {initial?.id && <input type="hidden" name="stockQuantity" value={initial.stockQuantity ?? 0} />}
          </div>
          <div>
            <label htmlFor="lowStockThreshold" className={label}>Low stock alert at</label>
            <input id="lowStockThreshold" name="lowStockThreshold" type="number" min="0" required defaultValue={initial?.lowStockThreshold ?? 10} className={input} />
          </div>
        </div>
        <div className="mt-4 flex flex-wrap gap-4 text-sm">
          <label className="flex items-center gap-2"><input type="checkbox" name="isActive" defaultChecked={initial?.isActive ?? true} className="size-4 accent-brand-700" /> Active</label>
          <label className="flex items-center gap-2"><input type="checkbox" name="isFeatured" defaultChecked={initial?.isFeatured} className="size-4 accent-brand-700" /> Featured</label>
          <label className="flex items-center gap-2"><input type="checkbox" name="isBestSeller" defaultChecked={initial?.isBestSeller} className="size-4 accent-brand-700" /> Best seller</label>
          <label className="flex items-center gap-2"><input type="checkbox" name="requiresPrescription" defaultChecked={initial?.requiresPrescription} className="size-4 accent-brand-700" /> Prescription required</label>
        </div>
      </section>

      <section className="rounded-xl border border-ink-100 bg-white p-5">
        <h2 className="mb-4 text-sm font-semibold text-ink-900">Organisation</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="categoryId" className={label}>Category</label>
            <select id="categoryId" name="categoryId" required defaultValue={initial?.categoryId ?? ""} className={input}>
              <option value="">Choose a category</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="brandId" className={label}>Brand</label>
            <select id="brandId" name="brandId" defaultValue={initial?.brandId ?? ""} className={input}>
              <option value="">No brand</option>
              {brands.map((b) => (
                <option key={b.id} value={b.id}>{b.name}</option>
              ))}
            </select>
          </div>
        </div>
      </section>

      <section className="rounded-xl border border-ink-100 bg-white p-5">
        <h2 className="mb-4 text-sm font-semibold text-ink-900">Images</h2>
        <div className="mb-3 flex items-center gap-3">
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-ink-200 px-3 py-2 text-xs font-medium text-ink-700 hover:bg-cream-100">
            {uploading ? <Loader2 className="size-4 animate-spin" /> : <Upload className="size-4" />}
            {uploading ? "Uploading…" : "Upload image"}
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="sr-only"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) upload(f);
              }}
            />
          </label>
          <span className="text-[11px] text-ink-400">JPG/PNG/WebP up to 8MB, or paste URLs below.</span>
        </div>
        {uploadError && <p className="mb-2 text-xs text-red-600">{uploadError}</p>}
        <label htmlFor="imageUrls" className={label}>Image URLs (one per line)</label>
        <textarea
          id="imageUrls"
          name="imageUrls"
          rows={3}
          value={images}
          onChange={(e) => setImages(e.target.value)}
          placeholder="https://…"
          className="w-full rounded-lg border border-ink-200 px-3 py-2 text-sm"
        />
      </section>

      <section className="rounded-xl border border-ink-100 bg-white p-5">
        <h2 className="mb-4 text-sm font-semibold text-ink-900">SEO</h2>
        <div className="grid gap-4">
          <div>
            <label htmlFor="seoTitle" className={label}>SEO title</label>
            <input id="seoTitle" name="seoTitle" defaultValue={initial?.seoTitle ?? ""} className={input} />
          </div>
          <div>
            <label htmlFor="seoDescription" className={label}>SEO description</label>
            <textarea id="seoDescription" name="seoDescription" rows={2} defaultValue={initial?.seoDescription ?? ""} className="w-full rounded-lg border border-ink-200 px-3 py-2 text-sm" />
          </div>
        </div>
      </section>

      <div className="flex gap-3">
        <button type="submit" disabled={pending} className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-700 px-5 text-sm font-semibold text-white hover:bg-brand-800 disabled:opacity-60">
          {pending && <Loader2 className="size-4 animate-spin" />}
          {initial?.id ? "Save changes" : "Create product"}
        </button>
      </div>
    </form>
  );
}
