"use client";

import { useState, useTransition } from "react";
import { Check, Minus, Plus, ShoppingBag, AlertCircle } from "lucide-react";
import { addToCartAction } from "@/actions/cart";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { toast } from "@/lib/toast";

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
  const [added, setAdded] = useState(false);
  const [quantity, setQuantity] = useState(1);

  function add() {
    startTransition(async () => {
      const res = await addToCartAction(productId, quantity);
      if (res.ok) {
        setAdded(true);
        toast({
          kind: "success",
          title: "Added to cart",
          description: res.message,
        });
        window.setTimeout(() => setAdded(false), 1800);
      } else {
        toast({ kind: "error", title: "Could not add to cart", description: res.message });
      }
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
        aria-label={added ? "Added to cart" : "Add to cart"}
        className={cn(
          "flex size-9 items-center justify-center rounded-full text-white shadow-sm ring-1 transition-all duration-300",
          added
            ? "animate-pop bg-emerald-600 ring-emerald-500"
            : "bg-brand-700 ring-brand-700 hover:scale-105 hover:bg-brand-800",
          className,
        )}
      >
        {pending ? (
          <span className="size-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
        ) : added ? (
          <Check className="animate-check size-4" />
        ) : (
          <Plus className="size-4 transition-transform duration-300 group-hover:rotate-90" />
        )}
      </button>
    );
  }

  return (
    <div className={cn("space-y-3", className)}>
      <div className="flex items-stretch gap-3">
        <div className="flex items-center rounded-xl border border-ink-200 bg-white">
          <button
            type="button"
            onClick={() => setQuantity((q) => Math.max(1, q - 1))}
            className="flex size-11 items-center justify-center rounded-l-xl text-ink-600 hover:bg-cream-100 disabled:opacity-40"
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
            className="flex size-11 items-center justify-center rounded-r-xl text-ink-600 hover:bg-cream-100 disabled:opacity-40"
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
          className={cn(
            "flex-1 transition-all duration-300",
            added && "bg-emerald-600 hover:bg-emerald-600",
          )}
        >
          {pending ? (
            <>
              <span className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
              Adding…
            </>
          ) : added ? (
            <>
              <Check className="animate-check size-4" /> Added to cart
            </>
          ) : (
            <>
              <ShoppingBag className="size-4" /> Add to cart
            </>
          )}
        </Button>
      </div>

      {requiresPrescription && (
        <p className="flex items-start gap-1.5 rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-700">
          <AlertCircle className="mt-0.5 size-3.5 shrink-0" />
          Prescription required. A pharmacist must approve your prescription before
          this item can be dispensed.
        </p>
      )}
    </div>
  );
}
