"use client";

const COLORS = ["#452A7D", "#64CCD7", "#2F97A6", "#B39DD9", "#F59E0B"];

export function Confetti({ count = 34 }: { count?: number }) {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-x-0 top-0 z-10 h-0 overflow-visible"
    >
      {Array.from({ length: count }).map((_, i) => {
        const left = (i * 37 + 11) % 100;
        const delay = ((i * 13) % 10) * 0.07;
        const drift = (((i * 29) % 9) - 4) * 13;
        const color = COLORS[i % COLORS.length];
        const width = 6 + (i % 3) * 2;
        const height = 10 + (i % 4) * 3;
        return (
          <span
            key={i}
            className="confetti-piece"
            style={
              {
                left: `${left}%`,
                background: color,
                width,
                height,
                animationDelay: `${delay}s`,
                "--drift": `${drift}px`,
              } as React.CSSProperties
            }
          />
        );
      })}
    </div>
  );
}
