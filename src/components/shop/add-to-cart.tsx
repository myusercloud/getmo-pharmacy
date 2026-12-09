"use client";

import { useState, useTransition } from "react";
import { Check, Minus, Plus, ShoppingBag, AlertCircle } from "lucide-react";
import { addToCartAction } from "@/actions/cart";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function AddToCartButton({
  productId,
  stock,
  requiresPrescription,
  variant = "full",
  className,
}: {
  productId: string;
  stock: number;
  requiresPrescription?: boolean;
  variant?: "full" | "compact";
  className?: string;
}) {
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [quantity, setQuantity] = useState(1);

  function add() {
    startTransition(async () => {
      const res = await addToCartAction(productId, quantity);
      setMessage({ ok: res.ok, text: res.message });
      setTimeout(() => setMessage(null), 4000);
    });
  }

  if (stock <= 0) {
    return (
      <Button variant="outline" disabled className={className}>
        Out of stock
      </Button>
    );
  }

  if (variant === "compact") {
    return (
      <button
        type="button"
        onClick={add}
        disabled={pending}
        aria-label="Add to cart"
        className={cn(
          "flex size-9 items-center justify-center rounded-full bg-white text-brand-700 shadow-sm ring-1 ring-ink-100 transition hover:bg-brand-700 hover:text-white disabled:opacity-60",
          className,
        )}
      >
        {pending ? (
          <span className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
        ) : (
          <ShoppingBag className="size-4" />
        )}
      </button>
    );
  }

  return (
    <div className={cn("space-y-3", className)}>
      <div className="flex items-stretch gap-3">
        <div className="flex items-center rounded-lg border border-ink-200 bg-white">
          <button
            type="button"
            onClick={() => setQuantity((q) => Math.max(1, q - 1))}
            className="flex size-11 items-center justify-center rounded-l-lg text-ink-600 hover:bg-cream-100 disabled:opacity-40"
            disabled={quantity <= 1}
            aria-label="Decrease quantity"
          >
            <Minus className="size-4" />
          </button>
          <span className="w-8 text-center text-sm font-semibold" aria-live="polite">
            {quantity}
          </span>
          <button
            type="button"
            onClick={() => setQuantity((q) => Math.min(stock, q + 1))}
            className="flex size-11 items-center justify-center rounded-r-lg text-ink-600 hover:bg-cream-100 disabled:opacity-40"
            disabled={quantity >= stock}
            aria-label="Increase quantity"
          >
            <Plus className="size-4" />
          </button>
        </div>
        <Button
          type="button"
          size="lg"
          onClick={add}
          disabled={pending}
          className="flex-1"
        >
          {pending ? (
            "Adding…"
          ) : (
            <>
              <ShoppingBag className="size-4" /> Add to cart
            </>
          )}
        </Button>
      </div>

      {requiresPrescription && (
        <p className="flex items-start gap-1.5 text-xs text-amber-700">
          <AlertCircle className="mt-0.5 size-3.5 shrink-0" />
          Prescription required. A pharmacist must approve your prescription before
          this item can be dispensed.
        </p>
      )}

      {message && (
        <p
          role="status"
          className={cn(
            "flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium",
            message.ok
              ? "bg-emerald-50 text-emerald-700"
              : "bg-red-50 text-red-700",
          )}
        >
          {message.ok ? <Check className="size-3.5" /> : <AlertCircle className="size-3.5" />}
          {message.text}
        </p>
      )}
    </div>
  );
}
