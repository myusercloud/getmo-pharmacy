"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { SORT_OPTIONS } from "@/lib/sort";

export function SortSelect({ basePath }: { basePath: string }) {
  const router = useRouter();
  const sp = useSearchParams();
  const current = sp.get("sort") ?? "featured";

  return (
    <label className="flex items-center gap-2 text-xs text-ink-500">
      <span className="hidden sm:inline">Sort by</span>
      <select
        value={current}
        onChange={(e) => {
          const params = new URLSearchParams(sp.toString());
          params.set("sort", e.target.value);
          params.delete("page");
          router.push(`${basePath}?${params.toString()}`);
        }}
        className="h-9 rounded-lg border border-ink-200 bg-white px-2.5 text-sm text-ink-800"
        aria-label="Sort products"
      >
        {SORT_OPTIONS.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  );
}
