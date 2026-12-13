import Link from "next/link";
import Image from "next/image";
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
      <span
        className={cn(
          "flex items-center justify-center",
          variant === "light" &&
            "rounded-xl bg-white px-2 py-1.5 shadow-sm ring-1 ring-white/40",
        )}
      >
        <Image
          src="/brand/getmo-mark.png"
          alt=""
          width={56}
          height={34}
          priority
          className="h-8 w-auto transition-transform duration-300 group-hover:-rotate-3 group-hover:scale-105"
        />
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
