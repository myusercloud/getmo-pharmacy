"use client";

import { useEffect } from "react";
import { AlertTriangle } from "lucide-react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center px-4 text-center">
      <div className="flex size-16 items-center justify-center rounded-full bg-red-50 text-red-600">
        <AlertTriangle className="size-8" />
      </div>
      <h1 className="display mt-5 text-2xl font-semibold text-ink-900">
        Something went wrong
      </h1>
      <p className="mt-2 max-w-md text-sm text-ink-500">
        We hit an unexpected error. Your cart and account are safe. Please try again,
        or contact support if the problem continues.
      </p>
      <button
        onClick={reset}
        className="mt-5 rounded-lg bg-brand-700 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-800"
      >
        Try again
      </button>
    </div>
  );
}
