import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { resolveCart } from "@/lib/cart";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { CheckoutForm } from "@/components/shop/checkout-form";
import { Breadcrumbs } from "@/components/shop/breadcrumbs";

export const metadata: Metadata = {
  title: "Secure checkout",
  robots: { index: false, follow: false },
};

export default async function CheckoutPage() {
  const cart = await resolveCart();
  if (cart.items.length === 0) redirect("/cart");

  const user = await getCurrentUser();

  const [defaultAddress, approvedCount] = await Promise.all([
    user
      ? prisma.address.findFirst({
          where: { userId: user.id },
          orderBy: [{ isDefault: "desc" }, { createdAt: "desc" }],
        })
      : Promise.resolve(null),
    user
      ? prisma.prescription.count({ where: { userId: user.id, status: "APPROVED" } })
      : Promise.resolve(0),
  ]);

  return (
    <div className="container-page py-8">
      <Breadcrumbs items={[{ label: "Cart", href: "/cart" }, { label: "Checkout" }]} />
      <h1 className="display mt-4 text-3xl font-semibold text-ink-900 sm:text-4xl">
        Checkout
      </h1>
      <p className="mt-1.5 text-sm text-ink-500">
        Secure, pharmacist-supervised ordering. Totals are verified on the server.
      </p>

      <div className="mt-7">
        <CheckoutForm
          items={cart.items.map((i) => ({
            productId: i.productId,
            name: i.name,
            image: i.image,
            quantity: i.quantity,
            lineTotal: i.lineTotal,
            requiresPrescription: i.requiresPrescription,
          }))}
          subtotal={cart.subtotal}
          deliveryFee={cart.deliveryFee}
          user={user ? { name: user.name, email: user.email, phone: user.phone } : null}
          defaultAddress={
            defaultAddress
              ? {
                  recipient: defaultAddress.recipient,
                  phone: defaultAddress.phone,
                  county: defaultAddress.county,
                  town: defaultAddress.town,
                  address: defaultAddress.address,
                  instructions: defaultAddress.instructions,
                }
              : null
          }
          hasApprovedPrescription={approvedCount > 0}
          hasPrescriptionItems={cart.hasPrescriptionItems}
        />
      </div>
    </div>
  );
}
