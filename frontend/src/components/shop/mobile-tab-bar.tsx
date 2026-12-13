"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  FileUp,
  Home,
  LayoutGrid,
  ShoppingBag,
  User,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

type TabItem = {
  href: string;
  label: string;
  icon: LucideIcon;
  exact?: boolean;
  match?: string[];
};

const items: TabItem[] = [
  { href: "/", label: "Home", icon: Home, exact: true },
  {
    href: "/products",
    label: "Shop",
    icon: LayoutGrid,
    match: ["/products", "/categories", "/search"],
  },
  {
    href: "/prescriptions/upload",
    label: "Prescriptions",
    icon: FileUp,
    match: ["/prescriptions"],
  },
  { href: "/cart", label: "Cart", icon: ShoppingBag, match: ["/cart", "/checkout"] },
  {
    href: "/account",
    label: "Account",
    icon: User,
    match: ["/account"],
  },
];

export function MobileTabBar({
  cartCount,
  signedIn,
}: {
  cartCount: number;
  signedIn: boolean;
}) {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Mobile navigation"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-ink-100 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-lg lg:hidden print:hidden"
    >
      <ul className="mx-auto flex max-w-lg items-stretch justify-around px-2">
        {items.map((item) => {
          const href =
            item.label === "Account" && !signedIn ? "/login" : item.href;
          const active = item.exact
            ? pathname === item.href
            : pathname === item.href ||
              (item.match?.some(
                (m) => pathname === m || pathname.startsWith(`${m}/`),
              ) ??
                false);
          const Icon = item.icon;

          return (
            <li key={item.label} className="flex-1">
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex flex-col items-center gap-0.5 py-2 text-[10px] font-medium transition-colors",
                  active ? "text-brand-700" : "text-ink-500",
                )}
              >
                <span
                  className={cn(
                    "relative flex h-8 min-w-10 items-center justify-center rounded-full px-2 transition-colors",
                    active && "bg-brand-50",
                  )}
                >
                  <Icon className="size-5" />
                  {item.label === "Cart" && cartCount > 0 && (
                    <span className="absolute -right-0.5 -top-0.5 flex min-w-4 items-center justify-center rounded-full bg-brand-700 px-1 text-[9px] font-bold leading-4 text-white">
                      {cartCount > 99 ? "99+" : cartCount}
                    </span>
                  )}
                </span>
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
