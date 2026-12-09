import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/shop/breadcrumbs";

export const metadata: Metadata = {
  title: "Frequently asked questions",
  description:
    "Answers about ordering medicines online, prescriptions, M-Pesa payments and delivery from Getmo Homecare.",
  alternates: { canonical: "/faq" },
};

const faqs = [
  {
    q: "Do I need a prescription to order medicines?",
    a: "Only for prescription-only medicines. These are clearly labelled 'Rx required' and are dispensed only after a registered pharmacist verifies a valid prescription. Everyday over-the-counter products, vitamins and wellness items do not require a prescription.",
  },
  {
    q: "How do I upload a prescription?",
    a: "Use the Upload prescription page. Add your contact details, attach a clear photo or PDF and consent to pharmacist review. Your document is stored privately and only authorised pharmacy staff can open it.",
  },
  {
    q: "How long does prescription review take?",
    a: "Most prescriptions are reviewed during business hours. If anything is unclear, a pharmacist will contact you using the details you provided. You can track the status in your account.",
  },
  {
    q: "Which payment methods do you accept?",
    a: "M-Pesa is our primary payment method, initiated securely through Safaricom's Daraja STK push. Cash on delivery is available on eligible orders. Card payments through a Kenyan gateway are planned.",
  },
  {
    q: "Is it safe to pay online?",
    a: "Yes. Payments are processed by the payment provider and verified on our server. We never see or store your M-Pesa PIN, and an order is only marked paid after the provider confirms the transaction.",
  },
  {
    q: "How much is delivery?",
    a: "Delivery is free on orders above KSh 5,000. Below that, a flat delivery fee applies. Same-day dispatch is available within Nairobi for orders placed before 3pm; countrywide delivery typically takes 1–2 business days.",
  },
  {
    q: "Can I return medicines?",
    a: "For safety and regulatory reasons, medicines cannot be returned once dispensed. Unopened, non-medicine items may be returned within 7 days. If you receive an incorrect or damaged item, contact us and we will make it right.",
  },
  {
    q: "How is my health data protected?",
    a: "Prescriptions and personal data are stored privately and processed in line with the Kenya Data Protection Act, 2019. We restrict access to authorised personnel and never publish your health documents.",
  },
];

export default function FaqPage() {
  return (
    <div className="container-page py-8">
      <Breadcrumbs items={[{ label: "FAQs" }]} />
      <div className="mx-auto mt-4 max-w-3xl">
        <p className="eyebrow">Help centre</p>
        <h1 className="display mt-1.5 text-3xl font-semibold text-ink-900 sm:text-4xl">
          Frequently asked questions
        </h1>
        <div className="mt-6 divide-y divide-ink-100 rounded-xl border border-ink-100 bg-white">
          {faqs.map((f) => (
            <details key={f.q} className="group p-5">
              <summary className="flex cursor-pointer items-center justify-between gap-3 text-sm font-semibold text-ink-900">
                {f.q}
                <span className="text-ink-400 transition group-open:rotate-45">+</span>
              </summary>
              <p className="mt-3 text-sm leading-relaxed text-ink-600">{f.a}</p>
            </details>
          ))}
        </div>
        <p className="mt-6 text-sm text-ink-500">
          Still need help? Visit our{" "}
          <a href="/contact" className="font-semibold text-brand-700 hover:underline">contact page</a>{" "}
          or chat with a pharmacist on WhatsApp.
        </p>
      </div>
    </div>
  );
}
