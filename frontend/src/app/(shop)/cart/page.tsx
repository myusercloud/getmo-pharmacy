import type { Metadata } from "next";
import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import { resolveCart } from "@/lib/cart";
import { CartView } from "@/components/shop/cart-view";
import { EmptyState } from "@/components/ui/states";
import { buttonVariants } from "@/components/ui/button";
import { Breadcrumbs } from "@/components/shop/breadcrumbs";

export const metadata: Metadata = {
  title: "Your cart",
  robots: { index: false, follow: false },
};

export default async function CartPage() {
  const cart = await resolveCart();

  return (
    <div className="container-page py-8">
      <Breadcrumbs items={[{ label: "Cart" }]} />
      <h1 className="display mt-4 text-3xl font-semibold text-ink-900 sm:text-4xl">
        Your cart
      </h1>
      <p className="mt-1.5 text-sm text-ink-500">
        {cart.count > 0
          ? `${cart.count} item${cart.count === 1 ? "" : "s"} ready for checkout`
          : "Your cart is waiting to be filled"}
      </p>

      <div className="mt-7">
        {cart.items.length === 0 ? (
          <EmptyState
            icon={<ShoppingBag className="size-6" />}
            title="Your cart is empty"
            description="Browse medicines, vitamins and health essentials to get started."
            action={
              <Link href="/products" className={buttonVariants()}>
                Start shopping
              </Link>
            }
          />
        ) : (
          <CartView
            items={cart.items.map((i) => ({
              productId: i.productId,
              slug: i.slug,
              name: i.name,
              image: i.image,
              price: i.price,
              quantity: i.quantity,
              lineTotal: i.lineTotal,
              stock: i.stock,
              requiresPrescription: i.requiresPrescription,
            }))}
            subtotal={cart.subtotal}
            deliveryFee={cart.deliveryFee}
            total={cart.total}
            freeDeliveryRemaining={cart.freeDeliveryRemaining}
            hasPrescriptionItems={cart.hasPrescriptionItems}
          />
        )}
      </div>
    </div>
  );
}
