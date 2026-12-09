import { PageHeader } from "@/components/admin/ui";
import { SettingsForm } from "@/components/admin/admin-forms";
import { getSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const settings = await getSettings();
  return (
    <div className="max-w-2xl">
      <PageHeader title="Site settings" description="Announcement, support contacts and delivery rules." />
      <section className="rounded-xl border border-ink-100 bg-white p-5">
        <SettingsForm
          initial={{
            announcement: settings.announcement,
            whatsapp: settings.whatsapp,
            supportPhone: settings.supportPhone,
            supportEmail: settings.supportEmail,
            deliveryFee: settings.deliveryFee,
            freeDeliveryThreshold: settings.freeDeliveryThreshold,
          }}
        />
      </section>
      <div className="mt-4 rounded-xl border border-ink-100 bg-white p-5 text-xs leading-relaxed text-ink-500">
        <p className="font-semibold text-ink-800">Environment-configured values</p>
        <p className="mt-1">
          Payment credentials, storage and SMTP are configured via environment variables for security. See <code className="rounded bg-cream-100 px-1">.env.example</code> and the README. Mock M-Pesa mode is disabled automatically in production.
        </p>
      </div>
    </div>
  );
}
