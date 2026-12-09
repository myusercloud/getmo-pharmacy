import type { Metadata } from "next";
import { Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { Breadcrumbs } from "@/components/shop/breadcrumbs";
import { getSettings } from "@/lib/settings";
import { whatsappLink } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact Getmo Homecare",
  description:
    "Speak to the Getmo Homecare pharmacy team about orders, prescriptions and delivery. Reach us by phone, email or WhatsApp.",
  alternates: { canonical: "/contact" },
};

export default async function ContactPage() {
  const settings = await getSettings();

  return (
    <div className="container-page py-8">
      <Breadcrumbs items={[{ label: "Contact" }]} />
      <div className="mt-4 max-w-2xl">
        <p className="eyebrow">Contact</p>
        <h1 className="display mt-1.5 text-3xl font-semibold text-ink-900 sm:text-4xl">
          We&apos;re here to help
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-ink-500">
          Questions about a product, an order or a prescription? Our team is ready
          to help. For medical emergencies, please contact your nearest hospital or
          emergency services.
        </p>
      </div>

      <div className="mt-8 grid gap-4 md:grid-cols-2">
        <div className="space-y-3">
          <a href={`tel:${settings.supportPhone}`} className="flex items-start gap-3 rounded-xl border border-ink-100 bg-white p-5 hover:border-brand-200">
            <span className="flex size-10 items-center justify-center rounded-full bg-brand-50 text-brand-700"><Phone className="size-5" /></span>
            <div>
              <p className="text-sm font-semibold text-ink-900">Call us</p>
              <p className="text-sm text-ink-600">{settings.supportPhone}</p>
              <p className="mt-0.5 text-xs text-ink-400">Mon–Sat, 8am–8pm</p>
            </div>
          </a>
          <a href={whatsappLink("Hello Getmo Homecare, I need some help.")} target="_blank" rel="noopener noreferrer" className="flex items-start gap-3 rounded-xl border border-ink-100 bg-white p-5 hover:border-brand-200">
            <span className="flex size-10 items-center justify-center rounded-full bg-emerald-50 text-emerald-700"><MessageCircle className="size-5" /></span>
            <div>
              <p className="text-sm font-semibold text-ink-900">WhatsApp</p>
              <p className="text-sm text-ink-600">Chat with a pharmacist</p>
              <p className="mt-0.5 text-xs text-ink-400">Fastest for quick questions</p>
            </div>
          </a>
          <a href={`mailto:${settings.supportEmail}`} className="flex items-start gap-3 rounded-xl border border-ink-100 bg-white p-5 hover:border-brand-200">
            <span className="flex size-10 items-center justify-center rounded-full bg-brand-50 text-brand-700"><Mail className="size-5" /></span>
            <div>
              <p className="text-sm font-semibold text-ink-900">Email</p>
              <p className="break-all text-sm text-ink-600">{settings.supportEmail}</p>
            </div>
          </a>
          <div className="flex items-start gap-3 rounded-xl border border-ink-100 bg-white p-5">
            <span className="flex size-10 items-center justify-center rounded-full bg-brand-50 text-brand-700"><MapPin className="size-5" /></span>
            <div>
              <p className="text-sm font-semibold text-ink-900">Service area</p>
              <p className="text-sm text-ink-600">Nairobi, Kenya</p>
              <p className="mt-0.5 text-xs text-ink-400">Delivering countrywide</p>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-ink-100 bg-white p-6">
          <h2 className="text-sm font-semibold text-ink-900">Prefer us to reach out?</h2>
          <p className="mt-1.5 text-sm text-ink-500">
            For order-specific help, include your order number. For prescription
            queries, please do not email sensitive documents — use the secure
            prescription upload instead.
          </p>
          <div className="mt-4 space-y-2 text-sm">
            <a href={`mailto:${settings.supportEmail}?subject=Order%20support`} className="block rounded-lg bg-brand-700 px-4 py-2.5 text-center font-semibold text-white hover:bg-brand-800">
              Email our support team
            </a>
            <a href="/prescriptions/upload" className="block rounded-lg border border-ink-200 px-4 py-2.5 text-center font-semibold text-ink-800 hover:bg-cream-100">
              Upload a prescription securely
            </a>
          </div>
          <p className="mt-4 text-xs leading-relaxed text-ink-400">
            Never share your M-Pesa PIN or one-time passwords with anyone, including
            people claiming to be from Getmo. We will never ask for them.
          </p>
        </div>
      </div>
    </div>
  );
}
