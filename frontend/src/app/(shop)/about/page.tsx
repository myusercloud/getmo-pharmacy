import type { Metadata } from "next";
import Link from "next/link";
import { HeartHandshake, ShieldCheck, Stethoscope, Truck } from "lucide-react";
import { Breadcrumbs } from "@/components/shop/breadcrumbs";
import { buttonVariants } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "About Getmo Homecare",
  description:
    "Getmo Homecare combines trusted home-based healthcare with a modern online pharmacy — genuine products, pharmacist-verified prescriptions and reliable delivery across Kenya.",
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <div className="container-page py-8">
      <Breadcrumbs items={[{ label: "About" }]} />
      <div className="mt-4 grid gap-10 lg:grid-cols-2">
        <div>
          <p className="eyebrow">Our story</p>
          <h1 className="display mt-1.5 text-3xl font-semibold leading-tight text-ink-900 sm:text-4xl">
            Clinical care, delivered to your home
          </h1>
          <div className="prose-content mt-4">
            <p>
              Getmo Homecare exists to bridge the gap between hospital and home.
              We provide professional home-based healthcare across Kenya — nursing,
              physiotherapy, equipment hire, lab services and chronic care support —
              delivered with compassion and clinical excellence.
            </p>
            <p>
              Our online pharmacy extends that same standard of care to everyday
              shopping. Browse genuine medicines, vitamins and home-health
              essentials, upload your prescription for pharmacist review, and pay
              securely with M-Pesa from anywhere in Kenya.
            </p>
            <p>
              We take prescription safety seriously. Restricted medicines are
              dispensed only after verification by a registered pharmacist, and
              your health information is treated as private under the Kenya Data
              Protection Act, 2019.
            </p>
          </div>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/products" className={buttonVariants()}>Shop the pharmacy</Link>
            <Link href="/contact" className={buttonVariants({ variant: "outline" })}>Talk to us</Link>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          {[
            { icon: ShieldCheck, title: "Genuine & safe", text: "Products sourced from trusted suppliers and stored correctly." },
            { icon: Stethoscope, title: "Pharmacist-led", text: "Prescription verification and professional guidance." },
            { icon: HeartHandshake, title: "Homecare heritage", text: "Years of delivering clinical care in Kenyan homes." },
            { icon: Truck, title: "Nationwide", text: "Same-day dispatch in Nairobi and courier countrywide." },
          ].map((v) => (
            <div key={v.title} className="rounded-xl border border-ink-100 bg-white p-5">
              <span className="flex size-10 items-center justify-center rounded-full bg-brand-50 text-brand-700">
                <v.icon className="size-5" />
              </span>
              <h2 className="mt-3 text-sm font-semibold text-ink-900">{v.title}</h2>
              <p className="mt-1 text-xs leading-relaxed text-ink-500">{v.text}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-14 rounded-2xl border border-ink-100 bg-white p-6 sm:p-8">
        <h2 className="display text-2xl font-semibold text-ink-900">Our commitment to you</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          {[
            { t: "Transparency", d: "Clear pricing in KES, secure payments and no hidden charges." },
            { t: "Privacy", d: "Your prescriptions and personal data are protected and never made public." },
            { t: "Professional care", d: "Restricted medicines are dispensed only after pharmacist approval." },
          ].map((c) => (
            <div key={c.t}>
              <p className="text-sm font-semibold text-ink-900">{c.t}</p>
              <p className="mt-1 text-xs leading-relaxed text-ink-500">{c.d}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
