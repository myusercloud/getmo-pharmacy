import Link from "next/link";
import { SearchX } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center px-4 text-center">
      <div className="flex size-16 items-center justify-center rounded-full bg-brand-50 text-brand-700">
        <SearchX className="size-8" />
      </div>
      <p className="mt-6 text-sm font-semibold uppercase tracking-widest text-brand-600">
        404
      </p>
      <h1 className="display mt-2 text-3xl font-semibold text-ink-900">
        Page not found
      </h1>
      <p className="mt-2 max-w-sm text-sm text-ink-500">
        The page you&apos;re looking for may have moved or no longer exists.
      </p>
      <div className="mt-6 flex gap-3">
        <Link href="/" className={buttonVariants()}>Back home</Link>
        <Link href="/products" className={buttonVariants({ variant: "outline" })}>
          Shop products
        </Link>
      </div>
    </div>
  );
}
