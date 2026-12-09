"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { SlidersHorizontal, X } from "lucide-react";
import { cn } from "@/lib/utils";

type Facets = {
  brands: { name: string; slug: string }[];
  categories: { id: string; name: string; slug: string }[];
};

export function ProductFilters({
  facets,
  basePath,
  lockedCategory,
  total,
}: {
  facets: Facets;
  basePath: string;
  lockedCategory?: string;
  total: number;
}) {
  const router = useRouter();
  const sp = useSearchParams();
  const [open, setOpen] = useState(false);

  const current = {
    brand: sp.get("brand") ?? "",
    min: sp.get("min") ?? "",
    max: sp.get("max") ?? "",
    inStock: sp.get("inStock") === "1",
    category: sp.get("category") ?? "",
  };

  function apply(formData: FormData) {
    const params = new URLSearchParams();
    const q = sp.get("q");
    const sort = sp.get("sort");
    if (q) params.set("q", q);
    if (sort) params.set("sort", sort);
    for (const key of ["brand", "min", "max", "category"]) {
      const v = String(formData.get(key) ?? "").trim();
      if (v) params.set(key, v);
    }
    if (formData.get("inStock")) params.set("inStock", "1");
    router.push(`${basePath}?${params.toString()}`);
    setOpen(false);
  }

  const body = (
    <form action={apply} className="space-y-5">
      {!lockedCategory && (
        <fieldset>
          <legend className="mb-2 text-xs font-bold uppercase tracking-wide text-ink-400">
            Category
          </legend>
          <select
            name="category"
            defaultValue={current.category}
            className="h-10 w-full rounded-lg border border-ink-200 bg-white px-3 text-sm"
          >
            <option value="">All categories</option>
            {facets.categories.map((c) => (
              <option key={c.id} value={c.slug}>
                {c.name}
              </option>
            ))}
          </select>
        </fieldset>
      )}

      <fieldset>
        <legend className="mb-2 text-xs font-bold uppercase tracking-wide text-ink-400">
          Brand
        </legend>
        <select
          name="brand"
          defaultValue={current.brand}
          className="h-10 w-full rounded-lg border border-ink-200 bg-white px-3 text-sm"
        >
          <option value="">All brands</option>
          {facets.brands.map((b) => (
            <option key={b.slug} value={b.slug}>
              {b.name}
            </option>
          ))}
        </select>
      </fieldset>

      <fieldset>
        <legend className="mb-2 text-xs font-bold uppercase tracking-wide text-ink-400">
          Price (KES)
        </legend>
        <div className="flex items-center gap-2">
          <input
            name="min"
            type="number"
            min={0}
            placeholder="Min"
            defaultValue={current.min}
            className="h-10 w-full rounded-lg border border-ink-200 px-3 text-sm"
          />
          <span className="text-ink-300">–</span>
          <input
            name="max"
            type="number"
            min={0}
            placeholder="Max"
            defaultValue={current.max}
            className="h-10 w-full rounded-lg border border-ink-200 px-3 text-sm"
          />
        </div>
      </fieldset>

      <label className="flex items-center gap-2 text-sm text-ink-700">
        <input
          type="checkbox"
          name="inStock"
          defaultChecked={current.inStock}
          className="size-4 rounded border-ink-300 accent-brand-700"
        />
        In stock only
      </label>

      <div className="flex gap-2 pt-1">
        <button
          type="submit"
          className="h-10 flex-1 rounded-lg bg-brand-700 text-sm font-semibold text-white hover:bg-brand-800"
        >
          Apply filters
        </button>
        <button
          type="button"
          onClick={() => router.push(basePath)}
          className="h-10 rounded-lg border border-ink-200 px-3 text-sm font-medium text-ink-600 hover:bg-cream-100"
        >
          Reset
        </button>
      </div>
    </form>
  );

  return (
    <>
      <div className="flex items-center justify-between lg:hidden">
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="flex items-center gap-2 rounded-lg border border-ink-200 bg-white px-3 py-2 text-sm font-medium"
        >
          <SlidersHorizontal className="size-4" /> Filters
        </button>
        <span className="text-xs text-ink-500">{total} products</span>
      </div>

      <aside className="hidden w-60 shrink-0 lg:block">
        <div className="sticky top-36 rounded-xl border border-ink-100 bg-white p-4">
          <h2 className="mb-4 flex items-center gap-2 text-sm font-semibold text-ink-900">
            <SlidersHorizontal className="size-4" /> Filters
          </h2>
          {body}
        </div>
      </aside>

      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-ink-950/40" onClick={() => setOpen(false)} aria-hidden />
          <div className="absolute bottom-0 left-0 right-0 max-h-[85vh] overflow-y-auto rounded-t-2xl bg-white p-5">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-base font-semibold">Filters</h2>
              <button type="button" onClick={() => setOpen(false)} aria-label="Close filters" className="rounded-lg p-1.5 hover:bg-cream-100">
                <X className="size-5" />
              </button>
            </div>
            {body}
          </div>
        </div>
      )}
    </>
  );
}
