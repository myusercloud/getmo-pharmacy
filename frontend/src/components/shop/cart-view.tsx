"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Loader2,
  Minus,
  Pill,
  Plus,
  ShieldCheck,
  Trash2,
  Truck,
} from "lucide-react";
import { formatKES } from "@/lib/money";
import { buttonVariants } from "@/components/ui/button";
import { removeCartItemAction, updateCartItemAction } from "@/actions/cart";
import { cn } from "@/lib/utils";

type Item = {
  productId: string;
  slug: string;
  name: string;
  image: string | null;
  price: number;
  quantity: number;
  lineTotal: number;
  stock: number;
  requiresPrescription: boolean;
};

export function CartView({
  items,
  subtotal,
  deliveryFee,
  total,
  freeDeliveryRemaining,
  hasPrescriptionItems,
}: {
  items: Item[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  freeDeliveryRemaining: number;
  hasPrescriptionItems: boolean;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [busyId, setBusyId] = useState<string | null>(null);

  function update(productId: string, qty: number) {
    setBusyId(productId);
    startTransition(async () => {
      const res = await updateCartItemAction(productId, qty);
      if (!res.ok) alert(res.message);
      router.refresh();
      setBusyId(null);
    });
  }

  function remove(productId: string) {
    setBusyId(productId);
    startTransition(async () => {
      await removeCartItemAction(productId);
      router.refresh();
      setBusyId(null);
    });
  }

  const threshold = subtotal + freeDeliveryRemaining;
  const progress =
    freeDeliveryRemaining <= 0 || threshold <= 0
      ? 100
      : Math.min(100, Math.round((subtotal / threshold) * 100));

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
      <div>
        {freeDeliveryRemaining > 0 ? (
          <div className="mb-4 rounded-xl border border-ink-100 bg-white p-4">
            <p className="flex items-center gap-2 text-sm text-ink-700">
              <Truck className="size-4 text-brand-600" />
              Add <strong>{formatKES(freeDeliveryRemaining)}</strong> more for free delivery.
            </p>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-ink-100">
              <div
                className="h-full rounded-full bg-accent-400"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        ) : (
          <div className="mb-4 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-medium text-emerald-700">
            <Truck className="size-4" /> You&apos;ve unlocked free delivery.
          </div>
        )}

        <ul className="space-y-3">
          {items.map((item) => (
            <li
              key={item.productId}
              className="flex gap-4 rounded-xl border border-ink-100 bg-white p-3.5"
            >
              <Link
                href={`/products/${item.slug}`}
                className="relative size-20 shrink-0 overflow-hidden rounded-lg bg-cream-100 sm:size-24"
              >
                {item.image ? (
                  <Image src={item.image} alt={item.name} fill sizes="96px" className="object-cover" />
                ) : (
                  <span className="flex h-full items-center justify-center text-ink-300">
                    <Pill className="size-7" />
                  </span>
                )}
              </Link>
              <div className="flex min-w-0 flex-1 flex-col">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <Link
                      href={`/products/${item.slug}`}
                      className="line-clamp-2 text-sm font-semibold text-ink-900 hover:text-brand-800"
                    >
                      {item.name}
                    </Link>
                    {item.requiresPrescription && (
                      <span className="mt-1 inline-block text-[11px] font-medium text-brand-700">
                        Prescription required
                      </span>
                    )}
                    <p className="mt-1 text-xs text-ink-500">{formatKES(item.price)} each</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => remove(item.productId)}
                    disabled={pending && busyId === item.productId}
                    className="rounded-md p-1.5 text-ink-400 hover:bg-red-50 hover:text-red-600"
                    aria-label={`Remove ${item.name}`}
                  >
                    {pending && busyId === item.productId ? (
                      <Loader2 className="size-4 animate-spin" />
                    ) : (
                      <Trash2 className="size-4" />
                    )}
                  </button>
                </div>
                <div className="mt-auto flex items-end justify-between pt-2">
                  <div className="flex items-center rounded-lg border border-ink-200">
                    <button
                      type="button"
                      onClick={() => update(item.productId, item.quantity - 1)}
                      className="flex size-8 items-center justify-center text-ink-600 hover:bg-cream-100 disabled:opacity-40"
                      disabled={item.quantity <= 1}
                      aria-label="Decrease quantity"
                    >
                      <Minus className="size-3.5" />
                    </button>
                    <span className="w-7 text-center text-sm font-semibold">{item.quantity}</span>
                    <button
                      type="button"
                      onClick={() => update(item.productId, item.quantity + 1)}
                      className="flex size-8 items-center justify-center text-ink-600 hover:bg-cream-100 disabled:opacity-40"
                      disabled={item.quantity >= item.stock}
                      aria-label="Increase quantity"
                    >
                      <Plus className="size-3.5" />
                    </button>
                  </div>
                  <span className="text-sm font-bold text-ink-900">
                    {formatKES(item.lineTotal)}
                  </span>
                </div>
              </div>
            </li>
          ))}
        </ul>

        <Link
          href="/products"
          className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-brand-700 hover:underline"
        >
          Continue shopping <ArrowRight className="size-4" />
        </Link>
      </div>

      <aside className="lg:sticky lg:top-32 lg:self-start">
        <div className="rounded-xl border border-ink-100 bg-white p-5">
          <h2 className="text-base font-semibold text-ink-900">Order summary</h2>
          <dl className="mt-4 space-y-2.5 text-sm">
            <div className="flex justify-between">
              <dt className="text-ink-500">Subtotal</dt>
              <dd className="font-medium text-ink-900">{formatKES(subtotal)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-ink-500">Delivery</dt>
              <dd className="font-medium text-ink-900">
                {deliveryFee === 0 ? "Free" : formatKES(deliveryFee)}
              </dd>
            </div>
            <div className="flex justify-between border-t border-ink-100 pt-3 text-base">
              <dt className="font-semibold text-ink-900">Total</dt>
              <dd className="font-bold text-ink-900">{formatKES(total)}</dd>
            </div>
          </dl>

          {hasPrescriptionItems && (
            <div className="mt-4 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs leading-relaxed text-amber-800">
              Your cart contains prescription medicines. You must be signed in with a
              pharmacist-approved prescription to complete checkout.
            </div>
          )}

          <Link
            href="/checkout"
            className={cn(buttonVariants({ size: "lg" }), "mt-4 w-full")}
          >
            Proceed to checkout <ArrowRight className="size-4" />
          </Link>

          <p className="mt-3 flex items-center justify-center gap-1.5 text-[11px] text-ink-400">
            <ShieldCheck className="size-3.5" /> Secure checkout · M-Pesa accepted
          </p>

          <div className="mt-4 rounded-lg bg-cream-100 p-3 text-xs text-ink-500">
            Have a coupon? Enter it at checkout. Prices and totals are re-verified
            securely on the server.
          </div>
        </div>
      </aside>
    </div>
  );
}
