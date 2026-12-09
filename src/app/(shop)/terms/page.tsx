import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/shop/breadcrumbs";
import { getSettings } from "@/lib/settings";

export const metadata: Metadata = {
  title: "Terms & conditions",
  description:
    "The terms governing use of the Getmo Homecare online pharmacy and ordering of medicines in Kenya.",
  alternates: { canonical: "/terms" },
};

export default async function TermsPage() {
  const settings = await getSettings();

  return (
    <div className="container-page py-8">
      <Breadcrumbs items={[{ label: "Terms" }]} />
      <div className="mx-auto mt-4 max-w-3xl">
        <p className="eyebrow">Legal</p>
        <h1 className="display mt-1.5 text-3xl font-semibold text-ink-900 sm:text-4xl">
          Terms &amp; conditions
        </h1>
        <p className="mt-2 text-xs text-ink-400">Last updated: {new Date().getFullYear()}</p>

        <div className="prose-content mt-6">
          <h2>Using this website</h2>
          <p>
            By using the Getmo Homecare website you agree to these terms. You must
            be legally able to enter into a contract and provide accurate
            information when creating an account or placing an order.
          </p>

          <h2>Orders and acceptance</h2>
          <p>
            An order is an offer to purchase. We may decline or cancel an order where
            a product is unavailable, a prescription cannot be verified, pricing was
            displayed in error, or we suspect fraud. Where payment has been made and
            an order is cancelled, we will arrange an appropriate refund.
          </p>

          <h2>Prescription medicines</h2>
          <p>
            Prescription-only medicines are dispensed only after verification of a
            valid prescription by a registered pharmacist. We may request additional
            information and may decline to dispense where it is unsafe or unlawful to
            do so. Submitting a prescription does not guarantee dispensing.
          </p>

          <h2>Product information</h2>
          <p>
            Product descriptions are provided for general information and are not a
            substitute for professional medical advice. Always read the label and
            packaging. If you are unsure whether a product is suitable for you,
            consult a pharmacist or doctor.
          </p>

          <h2>Pricing and payment</h2>
          <p>
            All prices are in Kenyan Shillings (KES) and include applicable taxes
            unless stated otherwise. Payment is processed through our payment
            providers. We do not store your M-Pesa PIN. Orders are confirmed only
            after the provider verifies payment.
          </p>

          <h2>Delivery</h2>
          <p>
            Delivery is subject to availability and to the timelines described in
            our delivery information. Risk passes to you on delivery. Please inspect
            items on receipt and report issues promptly.
          </p>

          <h2>Returns</h2>
          <p>
            For safety and regulatory reasons, medicines cannot be returned once
            dispensed. Unopened, non-medicine items may be returned within 7 days in
            original packaging. Faulty, damaged or incorrect items will be made right.
          </p>

          <h2>Accounts and security</h2>
          <p>
            You are responsible for keeping your account credentials secure and for
            activity under your account. Notify us promptly of any unauthorised use.
          </p>

          <h2>Limitation of liability</h2>
          <p>
            To the extent permitted by law, we are not liable for indirect or
            consequential loss arising from use of the website. Nothing in these
            terms excludes liability that cannot lawfully be excluded.
          </p>

          <h2>Contact</h2>
          <p>
            For questions about these terms, email{" "}
            <a href={`mailto:${settings.supportEmail}`}>{settings.supportEmail}</a>.
          </p>
        </div>
      </div>
    </div>
  );
}
