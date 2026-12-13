"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { Search, Loader2, ArrowRight, X } from "lucide-react";
import { formatKES } from "@/lib/money";
import { cn } from "@/lib/utils";

type Suggestion = {
  id: string;
  name: string;
  slug: string;
  price: number;
  requiresPrescription: boolean;
  image: string | null;
};

type CategorySuggestion = { name: string; slug: string };

export function SearchBar({
  className,
  autoFocus,
  placeholder = "Search medicines, vitamins, equipment…",
  onNavigate,
}: {
  className?: string;
  autoFocus?: boolean;
  placeholder?: string;
  onNavigate?: () => void;
}) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [products, setProducts] = useState<Suggestion[]>([]);
  const [categories, setCategories] = useState<CategorySuggestion[]>([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (boxRef.current && !boxRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  useEffect(() => {
    const q = query.trim();
    if (q.length < 2) {
      setProducts([]);
      setCategories([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(q)}`, {
          signal: controller.signal,
        });
        const data = await res.json();
        setProducts(data.products ?? []);
        setCategories(data.categories ?? []);
        setOpen(true);
      } catch {
        // aborted
      } finally {
        setLoading(false);
      }
    }, 250);
    return () => {
      controller.abort();
      clearTimeout(timer);
    };
  }, [query]);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const q = query.trim();
    if (!q) return;
    setOpen(false);
    onNavigate?.();
    router.push(`/search?q=${encodeURIComponent(q)}`);
  }

  const showDropdown = open && query.trim().length >= 2;

  return (
    <div ref={boxRef} className={cn("relative w-full", className)}>
      <form onSubmit={submit} role="search" className="relative">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-ink-400" />
        <input
          type="search"
          value={query}
          autoFocus={autoFocus}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => query.trim().length >= 2 && setOpen(true)}
          placeholder={placeholder}
          aria-label="Search products"
          className="h-11 w-full rounded-full border border-ink-200 bg-cream-100 pl-10 pr-28 text-sm text-ink-900 placeholder:text-ink-400 transition focus:border-brand-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20"
        />
        {query.length > 0 && (
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setOpen(false);
            }}
            aria-label="Clear search"
            className="absolute right-[5.4rem] top-1/2 flex size-6 -translate-y-1/2 items-center justify-center rounded-full text-ink-400 transition-all duration-200 hover:bg-ink-100 hover:text-ink-700"
          >
            <X className="size-3.5" />
          </button>
        )}
        <button
          type="submit"
          className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded-full bg-brand-700 px-4 py-1.5 text-xs font-semibold text-white transition hover:scale-[1.03] hover:bg-brand-800"
        >
          Search
        </button>
      </form>

      {showDropdown && (
        <div className="dropdown-morph absolute left-0 right-0 z-50 mt-2 overflow-hidden rounded-xl border border-ink-100 bg-white shadow-lift">
          {loading && products.length === 0 ? (
            <div className="flex items-center gap-2 px-4 py-6 text-sm text-ink-500">
              <Loader2 className="size-4 animate-spin" /> Searching…
            </div>
          ) : products.length === 0 && categories.length === 0 ? (
            <p className="px-4 py-6 text-sm text-ink-500">
              No matches for “{query}”. Try a product name or category.
            </p>
          ) : (
            <div className="max-h-96 overflow-y-auto">
              {categories.length > 0 && (
                <div className="border-b border-ink-100 px-2 py-2">
                  {categories.map((c) => (
                    <button
                      key={c.slug}
                      type="button"
                      onClick={() => {
                        setOpen(false);
                        onNavigate?.();
                        router.push(`/categories/${c.slug}`);
                      }}
                      className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-ink-700 hover:bg-cream-100"
                    >
                      <ArrowRight className="size-3.5 text-ink-400" />
                      {c.name}
                    </button>
                  ))}
                </div>
              )}
              {products.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    onNavigate?.();
                    router.push(`/products/${p.slug}`);
                  }}
                  className="flex w-full items-center gap-3 px-3 py-2.5 text-left hover:bg-cream-100"
                >
                  <span className="relative size-11 shrink-0 overflow-hidden rounded-md bg-cream-100">
                    {p.image && (
                      <Image
                        src={p.image}
                        alt=""
                        fill
                        sizes="44px"
                        className="object-cover"
                      />
                    )}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium text-ink-900">
                      {p.name}
                    </span>
                    <span className="text-xs text-ink-500">
                      {formatKES(p.price)}
                      {p.requiresPrescription && " · Prescription"}
                    </span>
                  </span>
                </button>
              ))}
              <button
                type="button"
                onClick={submit}
                className="flex w-full items-center justify-center gap-1.5 border-t border-ink-100 px-4 py-3 text-xs font-semibold text-brand-700 hover:bg-brand-50"
              >
                View all results <ArrowRight className="size-3.5" />
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
