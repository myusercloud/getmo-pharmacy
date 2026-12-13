"use client";

import { useEffect, useState } from "react";
import { AlertCircle, CheckCircle2, Info, X } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  TOAST_EVENT,
  type ToastDetail,
  type ToastKind,
} from "@/lib/toast";

type Item = ToastDetail & { id: number; leaving?: boolean };

const ICONS: Record<ToastKind, React.ElementType> = {
  success: CheckCircle2,
  error: AlertCircle,
  info: Info,
};

export function Toaster() {
  const [items, setItems] = useState<Item[]>([]);

  useEffect(() => {
    function onToast(event: Event) {
      const detail = (event as CustomEvent<ToastDetail>).detail;
      const id = Date.now() + Math.random();
      setItems((prev) => [...prev, { ...detail, id }].slice(-4));
      window.setTimeout(() => {
        setItems((prev) =>
          prev.map((i) => (i.id === id ? { ...i, leaving: true } : i)),
        );
        window.setTimeout(() => {
          setItems((prev) => prev.filter((i) => i.id !== id));
        }, 260);
      }, 3800);
    }
    window.addEventListener(TOAST_EVENT, onToast as EventListener);
    return () => window.removeEventListener(TOAST_EVENT, onToast as EventListener);
  }, []);

  return (
    <div
      aria-live="polite"
      aria-atomic="false"
      className="pointer-events-none fixed bottom-5 left-4 z-[80] flex w-[min(92vw,380px)] flex-col gap-2 sm:left-6"
    >
      {items.map((item) => {
        const kind = item.kind ?? "info";
        const Icon = ICONS[kind];
        return (
          <div
            key={item.id}
            className={cn(
              "pointer-events-auto flex items-start gap-3 rounded-xl border bg-white/95 p-3 shadow-lift backdrop-blur transition-all duration-300",
              item.leaving
                ? "-translate-y-1 scale-95 opacity-0"
                : "animate-pop opacity-100",
              kind === "success" && "border-emerald-200",
              kind === "error" && "border-red-200",
              kind === "info" && "border-brand-200",
            )}
          >
            <span
              className={cn(
                "mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full",
                kind === "success" && "bg-emerald-50 text-emerald-600",
                kind === "error" && "bg-red-50 text-red-600",
                kind === "info" && "bg-brand-50 text-brand-700",
              )}
            >
              <Icon className="size-4" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-ink-900">{item.title}</p>
              {item.description && (
                <p className="mt-0.5 text-xs leading-relaxed text-ink-500">
                  {item.description}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={() =>
                setItems((prev) =>
                  prev.map((i) => (i.id === item.id ? { ...i, leaving: true } : i)),
                )
              }
              className="rounded-md p-1 text-ink-400 hover:bg-ink-50 hover:text-ink-700"
              aria-label="Dismiss notification"
            >
              <X className="size-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
