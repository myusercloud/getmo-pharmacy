"use client";

import { useState } from "react";
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { ProductCard, type ProductCardData } from "@/components/shop/product-card";
import { cn } from "@/lib/utils";

const TABS = [
  { id: "popular", label: "Popular" },
  { id: "new", label: "New arrivals" },
  { id: "offers", label: "Promotions" },
] as const;

type TabId = (typeof TABS)[number]["id"];

export function FeaturedTabs({
  popular,
  newArrivals,
  offers,
}: {
  popular: ProductCardData[];
  newArrivals: ProductCardData[];
  offers: ProductCardData[];
}) {
  const [active, setActive] = useState<TabId>("popular");
  const items =
    active === "popular" ? popular : active === "new" ? newArrivals : offers;

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div
          role="tablist"
          aria-label="Featured products"
          className="no-scrollbar flex max-w-full overflow-x-auto rounded-full border border-ink-100 bg-white p-1 shadow-sm"
        >
          {TABS.map((tab) => (
            <button
              key={tab.id}
              role="tab"
              aria-selected={active === tab.id}
              onClick={() => setActive(tab.id)}
              className={cn(
                "relative rounded-full px-4 py-2 text-xs font-semibold transition-colors sm:text-sm",
                active === tab.id
                  ? "bg-brand-700 text-white shadow-sm"
                  : "text-ink-500 hover:text-brand-700",
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>
        <Link
          href="/products"
          className="learn-more hidden items-center gap-1.5 text-sm font-semibold text-brand-700 hover:underline sm:flex"
        >
          View all products <ArrowRight className="arrow size-4" />
        </Link>
      </div>

      <div
        key={active}
        className="mt-6 grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-4"
      >
        {items.map((product, index) => (
          <div
            key={product.id}
            className="animate-fade-up"
            style={{ animationDelay: `${index * 55}ms` }}
          >
            <ProductCard product={product} />
          </div>
        ))}
      </div>
      {items.length === 0 && (
        <p className="mt-6 rounded-xl border border-dashed border-ink-200 bg-white p-8 text-center text-sm text-ink-500">
          Nothing here yet — check back soon.
        </p>
      )}
    </div>
  );
}
