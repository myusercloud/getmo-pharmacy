import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { Logo } from "@/components/shop/logo";

export function AuthShell({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  return (
    <div className="container-page grid min-h-[70vh] items-center py-10 lg:grid-cols-2 lg:gap-16">
      <div className="hidden lg:block">
        <div className="rounded-2xl bg-brand-900 p-10 text-white">
          <Logo variant="light" />
          <h2 className="display mt-10 text-4xl font-semibold leading-tight">
            Pharmacy care,
            <br />
            made personal.
          </h2>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-brand-100">
            Manage your prescriptions, track orders and reorder essentials in
            seconds. Your health information is private and protected.
          </p>
          <div className="mt-8 flex items-center gap-2 text-xs text-accent-200">
            <ShieldCheck className="size-4" />
            Secure, pharmacist-supervised ordering
          </div>
        </div>
      </div>

      <div className="mx-auto w-full max-w-md">
        <div className="rounded-2xl border border-ink-100 bg-white p-7 shadow-soft sm:p-8">
          <h1 className="display text-2xl font-semibold text-ink-900">{title}</h1>
          <p className="mt-1.5 text-sm text-ink-500">{subtitle}</p>
          <div className="mt-6">{children}</div>
        </div>
        <p className="mt-4 text-center text-[11px] text-ink-400">
          By continuing you acknowledge our{" "}
          <Link href="/privacy" className="underline hover:text-ink-600">privacy policy</Link>{" "}
          and{" "}
          <Link href="/terms" className="underline hover:text-ink-600">terms</Link>.
        </p>
      </div>
    </div>
  );
}
