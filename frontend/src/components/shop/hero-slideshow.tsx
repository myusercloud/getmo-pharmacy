"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";

export type HeroSlide = {
  src: string;
  alt: string;
  position?: string;
};

export function HeroSlideshow({
  slides,
  interval = 7000,
}: {
  slides: HeroSlide[];
  interval?: number;
}) {
  const [active, setActive] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(query.matches);
    const onChange = (event: MediaQueryListEvent) =>
      setReducedMotion(event.matches);
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    if (reducedMotion || slides.length <= 1) return;
    const timer = window.setInterval(() => {
      setActive((current) => (current + 1) % slides.length);
    }, interval);
    return () => window.clearInterval(timer);
  }, [interval, reducedMotion, slides.length]);

  return (
    <>
      <div className="absolute inset-0" aria-hidden>
        {slides.map((slide, index) => {
          const isActive = index === active;
          return (
            <div
              key={slide.src}
              className={cn(
                "absolute inset-0 transition-opacity duration-[1200ms] ease-out",
                isActive ? "opacity-100" : "opacity-0",
              )}
            >
              <Image
                src={slide.src}
                alt={slide.alt}
                fill
                priority={index === 0}
                sizes="100vw"
                className={cn(
                  "object-cover",
                  slide.position,
                  isActive && !reducedMotion && "hero-kenburns",
                )}
              />
            </div>
          );
        })}
      </div>

      {slides.length > 1 && (
        <div className="absolute right-5 top-5 z-20 flex items-center gap-2 rounded-full border border-white/15 bg-brand-950/40 px-3 py-2 backdrop-blur sm:right-8 sm:top-7">
          {slides.map((slide, index) => (
            <button
              key={slide.src}
              type="button"
              onClick={() => setActive(index)}
              aria-label={`Show slide ${index + 1}`}
              aria-current={index === active}
              className={cn(
                "h-1.5 rounded-full transition-all duration-300",
                index === active
                  ? "w-7 bg-accent-400"
                  : "w-2.5 bg-white/40 hover:bg-white/75",
              )}
            />
          ))}
        </div>
      )}
    </>
  );
}
