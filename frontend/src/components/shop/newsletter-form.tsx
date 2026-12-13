"use client";

import { useActionState } from "react";
import { ArrowRight } from "lucide-react";
import { subscribeAction, type NewsletterState } from "@/actions/newsletter";

export function NewsletterForm({
  tone = "dark",
  ctaLabel = "Join",
}: {
  tone?: "dark" | "light";
  ctaLabel?: string;
}) {
  const [state, action, pending] = useActionState<NewsletterState, FormData>(
    subscribeAction,
    null,
  );

  return (
    <form action={action} className="w-full">
      <div className="flex items-center gap-2">
        <label htmlFor="newsletter-email" className="sr-only">
          Email address
        </label>
        <input
          id="newsletter-email"
          name="email"
          type="email"
          required
          placeholder="you@example.com"
          className={
            tone === "dark"
              ? "h-11 w-full rounded-lg border border-white/15 bg-white/10 px-4 text-sm text-white placeholder:text-white/50 focus:border-accent-300 focus:outline-none focus:ring-2 focus:ring-accent-400/30"
              : "h-11 w-full rounded-lg border border-ink-200 bg-white px-4 text-sm text-ink-900 placeholder:text-ink-400 focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
          }
        />
        <button
          type="submit"
          disabled={pending}
          className="flex h-11 shrink-0 items-center gap-1.5 rounded-lg bg-accent-400 px-4 text-sm font-semibold text-ink-950 transition hover:bg-accent-300 disabled:opacity-60"
        >
          {pending ? "…" : ctaLabel}
          <ArrowRight className="size-4" />
        </button>
      </div>
      {state?.error && <p className="mt-2 text-xs text-red-300">{state.error}</p>}
      {state?.success && <p className="mt-2 text-xs text-accent-200">{state.success}</p>}
    </form>
  );
}
