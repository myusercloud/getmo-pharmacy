"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bell,
  Heart,
  Home,
  MapPin,
  Package,
  FileText,
  User,
  LogOut,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { logoutAction } from "@/actions/auth";

const links = [
  { href: "/account", label: "Overview", icon: Home, exact: true },
  { href: "/account/orders", label: "Orders", icon: Package },
  { href: "/account/prescriptions", label: "Prescriptions", icon: FileText },
  { href: "/account/wishlist", label: "Wishlist", icon: Heart },
  { href: "/account/addresses", label: "Addresses", icon: MapPin },
  { href: "/account/notifications", label: "Notifications", icon: Bell },
  { href: "/account/profile", label: "Profile & security", icon: User },
];

export function AccountNav({ name, email }: { name: string; email: string }) {
  const pathname = usePathname();

  return (
    <div className="lg:sticky lg:top-32">
      <div className="mb-4 rounded-xl border border-ink-100 bg-white p-4">
        <div className="flex items-center gap-3">
          <span className="flex size-10 items-center justify-center rounded-full bg-brand-100 text-sm font-bold text-brand-800">
            {name.slice(0, 1).toUpperCase()}
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-ink-900">{name}</p>
            <p className="truncate text-xs text-ink-500">{email}</p>
          </div>
        </div>
      </div>

      <nav className="flex gap-1 overflow-x-auto rounded-xl border border-ink-100 bg-white p-1.5 no-scrollbar lg:flex-col lg:overflow-visible">
        {links.map((l) => {
          const active = l.exact ? pathname === l.href : pathname.startsWith(l.href);
          return (
            <Link
              key={l.href}
              href={l.href}
              className={cn(
                "flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition",
                active
                  ? "bg-brand-50 text-brand-800"
                  : "text-ink-600 hover:bg-cream-100",
              )}
            >
              <l.icon className="size-4" />
              <span className="whitespace-nowrap">{l.label}</span>
            </Link>
          );
        })}
        <form action={logoutAction} className="lg:mt-1 lg:border-t lg:border-ink-100 lg:pt-1">
          <button className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm font-medium text-ink-600 hover:bg-cream-100">
            <LogOut className="size-4" />
            <span className="whitespace-nowrap">Sign out</span>
          </button>
        </form>
      </nav>
    </div>
  );
}
