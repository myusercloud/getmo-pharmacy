import { Truck, Phone } from "lucide-react";
import { HeaderNav } from "@/components/shop/header-nav";
import { SiteFooter } from "@/components/shop/site-footer";
import { WhatsAppFloat } from "@/components/shop/whatsapp-float";
import { MobileTabBar } from "@/components/shop/mobile-tab-bar";
import { getCurrentUser } from "@/lib/auth";
import { getCartCount } from "@/lib/cart";
import { getSettings } from "@/lib/settings";
import { getNavCategories } from "@/lib/nav";

export default async function ShopLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [categories, user, cartCount, settings] = await Promise.all([
    getNavCategories(),
    getCurrentUser(),
    getCartCount(),
    getSettings(),
  ]);

  return (
    <div className="flex min-h-screen flex-col">
      <div className="bg-gradient-to-r from-brand-950 via-brand-900 to-ink-900 text-white">
        <div className="container-page flex h-9 items-center justify-between gap-4 text-[11px] sm:text-xs">
          <p className="flex items-center gap-1.5 truncate">
            <Truck className="size-3.5 shrink-0 text-accent-300" />
            <span className="truncate">{settings.announcement}</span>
          </p>
          <a
            href={`tel:${settings.supportPhone}`}
            className="hidden shrink-0 items-center gap-1.5 text-white/80 hover:text-white sm:flex"
          >
            <Phone className="size-3.5" /> {settings.supportPhone}
          </a>
        </div>
      </div>

      <HeaderNav
        categories={categories}
        user={user ? { name: user.name, email: user.email, role: user.role } : null}
        cartCount={cartCount}
      />

      <main id="main" className="flex-1">{children}</main>
      <SiteFooter />
      <WhatsAppFloat />
      <MobileTabBar cartCount={cartCount} signedIn={!!user} />
    </div>
  );
}
