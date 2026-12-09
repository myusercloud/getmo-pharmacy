import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/shop/breadcrumbs";
import { getSettings } from "@/lib/settings";

export const metadata: Metadata = {
  title: "Privacy policy",
  description:
    "How Getmo Homecare collects, uses and protects your personal and health data under the Kenya Data Protection Act, 2019.",
  alternates: { canonical: "/privacy" },
};

export default async function PrivacyPage() {
  const settings = await getSettings();

  return (
    <div className="container-page py-8">
      <Breadcrumbs items={[{ label: "Privacy" }]} />
      <div className="mx-auto mt-4 max-w-3xl">
        <p className="eyebrow">Legal</p>
        <h1 className="display mt-1.5 text-3xl font-semibold text-ink-900 sm:text-4xl">
          Privacy policy
        </h1>
        <p className="mt-2 text-xs text-ink-400">Last updated: {new Date().getFullYear()}</p>

        <div className="prose-content mt-6">
          <h2>Who we are</h2>
          <p>
            Getmo Homecare provides home-based healthcare and an online pharmacy in
            Kenya. This policy explains how we handle personal and health data in
            line with the Kenya Data Protection Act, 2019.
          </p>

          <h2>Information we collect</h2>
          <ul>
            <li>Contact details such as your name, email and phone number.</li>
            <li>Delivery addresses and order information.</li>
            <li>Payment references from the payment provider (we never store your M-Pesa PIN).</li>
            <li>Prescription documents and related health information you submit.</li>
            <li>Account credentials and technical data such as device and usage information.</li>
          </ul>

          <h2>How we use your information</h2>
          <ul>
            <li>To process and deliver your orders.</li>
            <li>To verify prescriptions and dispense medicines safely and lawfully.</li>
            <li>To provide customer support and respond to your enquiries.</li>
            <li>To send transactional notifications about your orders and prescriptions.</li>
            <li>To prevent fraud, comply with legal obligations and improve our services.</li>
          </ul>

          <h2>Prescription and health data</h2>
          <p>
            Prescription documents are stored privately. They are accessible only to
            you and to authorised pharmacy personnel who need them to review and
            dispense your medicines. We do not publish or sell health data.
          </p>

          <h2>Sharing</h2>
          <p>
            We share data only with service providers who help us operate — such as
            payment processors, courier partners and hosting providers — and only to
            the extent needed, under appropriate safeguards. We may disclose data
            where required by law or by a competent authority.
          </p>

          <h2>Security</h2>
          <p>
            We use access controls, encryption in transit, secure password hashing
            and audit logging. No system is perfectly secure, but we work to protect
            your data and limit access to those who need it.
          </p>

          <h2>Your rights</h2>
          <p>
            Subject to applicable law, you may request access to, correction of, or
            deletion of your personal data, and you may object to certain processing.
            To exercise these rights, contact us using the details below.
          </p>

          <h2>Retention</h2>
          <p>
            We retain data for as long as needed to provide services and to meet
            legal, regulatory and pharmacy record-keeping obligations.
          </p>

          <h2>Contact</h2>
          <p>
            Questions about privacy? Email{" "}
            <a href={`mailto:${settings.supportEmail}`}>{settings.supportEmail}</a>{" "}
            or call{" "}
            <a href={`tel:${settings.supportPhone}`}>{settings.supportPhone}</a>.
          </p>
        </div>
      </div>
    </div>
  );
}
