"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { Heart } from "lucide-react";
import { toggleWishlistAction } from "@/actions/wishlist";
import { cn } from "@/lib/utils";

export function WishlistButton({
  productId,
  initialActive = false,
  className,
  label,
}: {
  productId: string;
  initialActive?: boolean;
  className?: string;
  label?: string;
}) {
  const [active, setActive] = useState(initialActive);
  const [requiresAuth, setRequiresAuth] = useState(false);
  const [pending, startTransition] = useTransition();

  function toggle() {
    startTransition(async () => {
      const res = await toggleWishlistAction(productId);
      if (res.requiresAuth) {
        setRequiresAuth(true);
        setTimeout(() => setRequiresAuth(false), 5000);
        return;
      }
      if (res.ok) setActive(!!res.active);
    });
  }

  return (
    <div className={cn("relative", className)}>
      <button
        type="button"
        onClick={toggle}
        disabled={pending}
        aria-pressed={active}
        aria-label={active ? "Remove from wishlist" : "Save to wishlist"}
        className={cn(
          "flex items-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium transition",
          active
            ? "border-brand-200 bg-brand-50 text-brand-700"
            : "border-ink-200 bg-white text-ink-600 hover:border-brand-200 hover:text-brand-700",
          label ? "" : "justify-center",
        )}
      >
        <Heart className={cn("size-4", active && "fill-brand-600 text-brand-600")} />
        {label && <span>{active ? "Saved" : label}</span>}
      </button>
      {requiresAuth && (
        <div className="absolute right-0 top-full z-20 mt-2 w-56 rounded-lg border border-ink-100 bg-white p-3 text-xs shadow-lift">
          <p className="text-ink-600">Sign in to save items to your wishlist.</p>
          <Link
            href="/login?next=/account/wishlist"
            className="mt-2 inline-block font-semibold text-brand-700 hover:underline"
          >
            Sign in →
          </Link>
        </div>
      )}
    </div>
  );
}
