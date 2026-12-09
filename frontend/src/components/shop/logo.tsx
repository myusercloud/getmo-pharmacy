import Link from "next/link";
import { cn } from "@/lib/utils";

export function Logo({
  className,
  variant = "dark",
}: {
  className?: string;
  variant?: "dark" | "light";
}) {
  return (
    <Link
      href="/"
      aria-label="Getmo Homecare — home"
      className={cn("group flex items-center gap-2.5", className)}
    >
      <span className="relative flex size-9 items-center justify-center rounded-full bg-brand-700 shadow-sm">
        <span className="display text-xl font-black leading-none text-white">
          g
        </span>
        <svg
          viewBox="0 0 24 24"
          className="absolute -bottom-1 -right-1 size-4 text-accent-400 drop-shadow"
          aria-hidden
        >
          <path
            d="M10 2h4v6h6v4h-6v6h-4v-6H4v-4h6V2Z"
            fill="currentColor"
            stroke="white"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
        </svg>
      </span>
      <span className="flex flex-col leading-none">
        <span
          className={cn(
            "display text-[1.35rem] font-black tracking-tight",
            variant === "light" ? "text-white" : "text-brand-900",
          )}
        >
          getmo
        </span>
        <span
          className={cn(
            "mt-0.5 text-[0.55rem] font-bold uppercase tracking-[0.28em]",
            variant === "light" ? "text-accent-200" : "text-ink-500",
          )}
        >
          Homecare
        </span>
      </span>
    </Link>
  );
}
