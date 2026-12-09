import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/shop/breadcrumbs";
import { getSettings } from "@/lib/settings";
import { formatKES } from "@/lib/money";

export const metadata: Metadata = {
  title: "Delivery, payment & returns",
  description:
    "Getmo Homecare delivery timelines, fees, payment options and returns policy for pharmacy orders in Kenya.",
  alternates: { canonical: "/delivery" },
};

export default async function DeliveryPage() {
  const settings = await getSettings();

  return (
    <div className="container-page py-8">
      <Breadcrumbs items={[{ label: "Delivery & returns" }]} />
      <div className="mx-auto mt-4 max-w-3xl">
        <p className="eyebrow">Shipping</p>
        <h1 className="display mt-1.5 text-3xl font-semibold text-ink-900 sm:text-4xl">
          Delivery, payment &amp; returns
        </h1>

        <div className="prose-content mt-6">
          <h2>Delivery</h2>
          <p>
            We dispatch orders from Nairobi. Same-day dispatch is available for
            orders placed before 3pm within Nairobi, subject to stock and
            prescription verification. Countrywide delivery is handled by trusted
            courier partners and typically arrives within 1–2 business days.
          </p>
          <ul>
            <li>
              Flat delivery fee: <strong>{formatKES(settings.deliveryFee)}</strong>.
            </li>
            <li>
              Free delivery on orders over{" "}
              <strong>{formatKES(settings.freeDeliveryThreshold)}</strong>.
            </li>
            <li>Delivery timelines may extend for remote areas or public holidays.</li>
          </ul>

          <h2>Payment</h2>
          <p>
            M-Pesa is our primary payment method. You will receive an STK push on
            your phone; enter your PIN to authorise the payment. An order is only
            marked paid once Safaricom confirms the transaction. We never ask for
            your M-Pesa PIN.
          </p>
          <p>
            Cash on delivery is available on eligible orders. Card payments through
            a Kenyan gateway are planned and will be enabled once configured.
          </p>

          <h2>Prescription orders</h2>
          <p>
            Orders containing prescription-only medicines are not dispatched until
            a pharmacist has verified a valid prescription. If your prescription
            cannot be approved, any payment for affected items will be addressed
            through our refund process.
          </p>

          <h2>Returns &amp; refunds</h2>
          <ul>
            <li>
              For safety and regulatory reasons, medicines cannot be returned once
              dispensed.
            </li>
            <li>
              Unopened, non-medicine products may be returned within 7 days in
              original packaging.
            </li>
            <li>
              If you receive an incorrect, damaged or expired item, contact us
              within 48 hours and we will arrange a replacement or refund.
            </li>
            <li>
              Approved refunds are processed back through the original payment
              method where possible.
            </li>
          </ul>

          <h2>Contact</h2>
          <p>
            For delivery or returns help, call{" "}
            <a href={`tel:${settings.supportPhone}`}>{settings.supportPhone}</a> or
            email{" "}
            <a href={`mailto:${settings.supportEmail}`}>{settings.supportEmail}</a>.
          </p>
        </div>
      </div>
    </div>
  );
}
