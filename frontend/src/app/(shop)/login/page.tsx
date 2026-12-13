import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AuthShell } from "@/components/auth/auth-shell";
import { LoginForm } from "@/components/auth/auth-forms";
import { getCurrentUser, isStaff } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Sign in",
  robots: { index: false, follow: false },
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; signedout?: string }>;
}) {
  const { next, signedout } = await searchParams;
  const user = await getCurrentUser();
  if (user) {
    const safeNext = next?.startsWith("/") && !next.startsWith("//") ? next : null;
    const nextAllowed =
      safeNext &&
      !safeNext.startsWith("/account") &&
      (!safeNext.startsWith("/admin") || isStaff(user.role));
    if (nextAllowed) redirect(safeNext!);
    redirect("/products");
  }

  return (
    <AuthShell
      title="Welcome back"
      subtitle="Sign in to manage orders, prescriptions and your account."
    >
      {signedout && (
        <div className="mb-4 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-xs leading-relaxed text-emerald-800">
          <p className="font-semibold">You have been signed out.</p>
          <p className="mt-1">You can sign in again, or head back to the storefront.</p>
          <div className="mt-2 flex flex-wrap gap-3">
            <Link href="/" className="font-semibold text-brand-700 hover:underline">
              Continue to storefront →
            </Link>
            <Link href="/products" className="font-semibold text-brand-700 hover:underline">
              Browse products
            </Link>
          </div>
        </div>
      )}
      <LoginForm next={next} />
      <div className="mt-4 border-t border-ink-100 pt-4 text-center">
        <Link href="/" className="text-xs font-medium text-ink-500 hover:text-brand-700">
          ← Back to storefront
        </Link>
      </div>
    </AuthShell>
  );
}
