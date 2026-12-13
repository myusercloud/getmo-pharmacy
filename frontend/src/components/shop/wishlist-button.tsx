"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { Heart } from "lucide-react";
import { toggleWishlistAction } from "@/actions/wishlist";
import { cn } from "@/lib/utils";
import { toast } from "@/lib/toast";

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
  const [popped, setPopped] = useState(false);
  const [requiresAuth, setRequiresAuth] = useState(false);
  const [pending, startTransition] = useTransition();

  function toggle() {
    startTransition(async () => {
      const res = await toggleWishlistAction(productId);
      if (res.requiresAuth) {
        setRequiresAuth(true);
        toast({
          kind: "info",
          title: "Sign in to save items",
          description: "Create an account or sign in to use your wishlist.",
        });
        setTimeout(() => setRequiresAuth(false), 5000);
        return;
      }
      if (res.ok) {
        setActive(!!res.active);
        setPopped(true);
        setTimeout(() => setPopped(false), 500);
        toast({
          kind: "success",
          title: res.active ? "Saved to wishlist" : "Removed from wishlist",
        });
      }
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
          "flex items-center gap-2 text-sm font-medium transition-all duration-200",
          label
            ? "rounded-lg border px-3 py-2"
            : "size-9 justify-center rounded-full bg-white/95 shadow-sm ring-1 ring-ink-100 backdrop-blur hover:scale-105",
          active
            ? "border-brand-200 bg-brand-50 text-brand-700"
            : label
              ? "border-ink-200 bg-white text-ink-600 hover:border-brand-200 hover:text-brand-700"
              : "text-ink-600 hover:text-brand-700",
        )}
      >
        <Heart
          className={cn(
            "size-4 transition-colors",
            active && "fill-brand-600 text-brand-600",
            popped && "animate-heart",
          )}
        />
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
