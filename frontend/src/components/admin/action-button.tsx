"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

type Result = { ok: boolean; message: string };

export function ActionButton({
  action,
  id,
  children,
  confirm,
  variant = "default",
  className,
}: {
  action: (id: string) => Promise<Result>;
  id: string;
  children: React.ReactNode;
  confirm?: string;
  variant?: "default" | "danger" | "brand";
  className?: string;
}) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [message, setMessage] = useState<string | null>(null);

  return (
    <span className="inline-flex flex-col items-start gap-1">
      <button
        type="button"
        disabled={pending}
        onClick={() => {
          if (confirm && !window.confirm(confirm)) return;
          start(async () => {
            const res = await action(id);
            setMessage(res.message);
            router.refresh();
            setTimeout(() => setMessage(null), 4000);
          });
        }}
        className={cn(
          "inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium transition disabled:opacity-50",
          variant === "danger"
            ? "border-red-200 text-red-600 hover:bg-red-50"
            : variant === "brand"
              ? "border-brand-200 text-brand-700 hover:bg-brand-50"
              : "border-ink-200 text-ink-600 hover:bg-cream-100",
          className,
        )}
      >
        {pending && <Loader2 className="size-3 animate-spin" />}
        {children}
      </button>
      {message && <span className="max-w-56 text-[10px] leading-tight text-ink-500">{message}</span>}
    </span>
  );
}
