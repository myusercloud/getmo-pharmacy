import type { Metadata } from "next";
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
  searchParams: Promise<{ next?: string }>;
}) {
  const { next } = await searchParams;
  const user = await getCurrentUser();
  if (user) {
    const safeNext = next?.startsWith("/") && !next.startsWith("//") ? next : null;
    if (isStaff(user.role)) {
      redirect(safeNext?.startsWith("/admin") ? safeNext : "/admin");
    }
    redirect(safeNext && !safeNext.startsWith("/admin") ? safeNext : "/account");
  }

  return (
    <AuthShell
      title="Welcome back"
      subtitle="Sign in to manage orders, prescriptions and your account."
    >
      <LoginForm next={next} />
    </AuthShell>
  );
}
