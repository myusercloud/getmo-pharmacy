import type { Metadata } from "next";
import { requireUser } from "@/lib/auth";
import { formatDate } from "@/lib/utils";
import { ProfileForm, PasswordForm } from "@/components/account/account-forms";

export const metadata: Metadata = {
  title: "Profile & security",
  robots: { index: false, follow: false },
};

export default async function ProfilePage() {
  const user = await requireUser();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="display text-3xl font-semibold text-ink-900">Profile &amp; security</h1>
        <p className="mt-1.5 text-sm text-ink-500">Manage your personal details and password.</p>
      </div>

      <section className="rounded-xl border border-ink-100 bg-white p-5">
        <h2 className="mb-4 text-sm font-semibold text-ink-900">Personal details</h2>
        <ProfileForm name={user.name} phone={user.phone} />
        <div className="mt-5 grid gap-2 border-t border-ink-100 pt-4 text-xs text-ink-500 sm:grid-cols-2">
          <p>Email: <span className="font-medium text-ink-800">{user.email}</span></p>
          <p>Member since: <span className="font-medium text-ink-800">{formatDate(user.createdAt)}</span></p>
        </div>
        <p className="mt-2 text-[11px] text-ink-400">
          To change your email address, please contact support for verification.
        </p>
      </section>

      <section className="rounded-xl border border-ink-100 bg-white p-5">
        <h2 className="mb-4 text-sm font-semibold text-ink-900">Change password</h2>
        <PasswordForm />
      </section>
    </div>
  );
}
