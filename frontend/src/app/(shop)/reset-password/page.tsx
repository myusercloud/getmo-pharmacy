import type { Metadata } from "next";
import Link from "next/link";
import { AuthShell } from "@/components/auth/auth-shell";
import { ResetForm } from "@/components/auth/auth-forms";

export const metadata: Metadata = {
  title: "Choose a new password",
  robots: { index: false, follow: false },
};

export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const { token } = await searchParams;

  return (
    <AuthShell
      title="Choose a new password"
      subtitle="Your reset link is valid for one hour."
    >
      {token ? (
        <ResetForm token={token} />
      ) : (
        <div className="text-sm text-ink-600">
          <p>This reset link is missing or invalid.</p>
          <Link href="/forgot-password" className="mt-3 inline-block font-semibold text-brand-700 hover:underline">
            Request a new link
          </Link>
        </div>
      )}
    </AuthShell>
  );
}
