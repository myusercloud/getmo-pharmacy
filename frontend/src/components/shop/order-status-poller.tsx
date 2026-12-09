"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";

export function OrderStatusPoller({
  orderNumber,
  paymentStatus,
}: {
  orderNumber: string;
  paymentStatus: string;
}) {
  const router = useRouter();
  const [checking, setChecking] = useState(false);
  const pending = paymentStatus === "PENDING" || paymentStatus === "INITIATED";

  useEffect(() => {
    if (!pending) return;
    let active = true;
    const timer = setInterval(async () => {
      try {
        setChecking(true);
        const res = await fetch(`/api/orders/${orderNumber}/status`, {
          cache: "no-store",
        });
        if (!res.ok) return;
        const data = await res.json();
        if (active && data.paymentStatus !== paymentStatus) {
          router.refresh();
        }
      } catch {
        // ignore network hiccups
      } finally {
        if (active) setChecking(false);
      }
    }, 6000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [orderNumber, paymentStatus, pending, router]);

  if (!pending) return null;
  return (
    <p className="mt-3 flex items-center gap-2 text-xs text-ink-500">
      {checking ? (
        <Loader2 className="size-3.5 animate-spin" />
      ) : (
        <span className="size-2 rounded-full bg-amber-400" />
      )}
      Checking payment status automatically…
    </p>
  );
}
