import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

export function Rating({
  value,
  count,
  size = 14,
  className,
}: {
  value: number;
  count?: number;
  size?: number;
  className?: string;
}) {
  const rounded = Math.round(value);
  return (
    <div className={cn("flex items-center gap-1.5", className)}>
      <div className="flex items-center" aria-label={`Rated ${value.toFixed(1)} out of 5`}>
        {[1, 2, 3, 4, 5].map((n) => (
          <Star
            key={n}
            width={size}
            height={size}
            className={cn(
              n <= rounded
                ? "fill-amber-400 text-amber-400"
                : "fill-ink-100 text-ink-200",
            )}
            aria-hidden
          />
        ))}
      </div>
      {typeof count === "number" && (
        <span className="text-xs text-ink-500">
          {value > 0 ? value.toFixed(1) : "New"}
          {count > 0 ? ` (${count})` : ""}
        </span>
      )}
    </div>
  );
}
