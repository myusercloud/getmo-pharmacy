"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Boxes,
  CreditCard,
  FolderTree,
  LayoutDashboard,
  LogOut,
  Menu,
  Newspaper,
  Package,
  ClipboardList,
  Settings,
  ShieldCheck,
  ShoppingCart,
  Star,
  Tags,
  Users,
  ScrollText,
  Store,
  X,
} from "lucide-react";
import { Logo } from "@/components/shop/logo";
import { cn } from "@/lib/utils";
import { logoutAction } from "@/actions/auth";
import type { Permission } from "@/lib/rbac";
import { ROLE_LABELS } from "@/lib/rbac";
import type { Role } from "@prisma/client";

type NavItem = {
  href: string;
  label: string;
  icon: typeof LayoutDashboard;
  permission?: Permission;
  exact?: boolean;
};

const groups: { title: string; items: NavItem[] }[] = [
  {
    title: "Overview",
    items: [{ href: "/admin", label: "Dashboard", icon: LayoutDashboard, permission: "dashboard:read", exact: true }],
  },
  {
    title: "Catalogue",
    items: [
      { href: "/admin/products", label: "Products", icon: Package, permission: "products:read" },
      { href: "/admin/categories", label: "Categories & brands", icon: FolderTree, permission: "categories:write" },
      { href: "/admin/inventory", label: "Inventory", icon: Boxes, permission: "inventory:write" },
    ],
  },
  {
    title: "Sales",
    items: [
      { href: "/admin/orders", label: "Orders", icon: ShoppingCart, permission: "orders:read" },
      { href: "/admin/transactions", label: "Transactions", icon: CreditCard, permission: "transactions:read" },
      { href: "/admin/customers", label: "Customers", icon: Users, permission: "customers:read" },
    ],
  },
  {
    title: "Clinical",
    items: [
      { href: "/admin/prescriptions", label: "Prescriptions", icon: ClipboardList, permission: "prescriptions:read" },
    ],
  },
  {
    title: "Marketing",
    items: [
      { href: "/admin/coupons", label: "Coupons", icon: Tags, permission: "coupons:write" },
      { href: "/admin/content", label: "Content & blog", icon: Newspaper, permission: "content:write" },
      { href: "/admin/reviews", label: "Reviews", icon: Star, permission: "content:write" },
    ],
  },
  {
    title: "System",
    items: [
      { href: "/admin/users", label: "Staff & roles", icon: ShieldCheck, permission: "users:manage" },
      { href: "/admin/settings", label: "Site settings", icon: Settings, permission: "settings:manage" },
      { href: "/admin/audit", label: "Audit log", icon: ScrollText, permission: "audit:read" },
    ],
  },
];

export function AdminShell({
  children,
  user,
  permissions,
}: {
  children: React.ReactNode;
  user: { name: string; email: string; role: Role };
  permissions: Permission[];
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const can = (p?: Permission) => !p || permissions.includes(p);

  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center justify-between border-b border-white/10 px-4">
        <div className="rounded-lg bg-white px-2.5 py-1.5">
          <Logo />
        </div>
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="rounded-lg p-1.5 text-white/70 hover:bg-white/10 lg:hidden"
          aria-label="Close menu"
        >
          <X className="size-5" />
        </button>
      </div>

      <div className="border-b border-white/10 px-4 py-3">
        <p className="text-[10px] font-bold uppercase tracking-widest text-accent-300">
          Admin console
        </p>
        <p className="mt-1 truncate text-sm font-semibold text-white">{user.name}</p>
        <p className="truncate text-[11px] text-white/50">{ROLE_LABELS[user.role]}</p>
      </div>

      <nav className="flex-1 space-y-4 overflow-y-auto px-3 py-4">
        {groups.map((group) => {
          const visible = group.items.filter((i) => can(i.permission));
          if (visible.length === 0) return null;
          return (
            <div key={group.title}>
              <p className="px-2 pb-1.5 text-[10px] font-bold uppercase tracking-widest text-white/35">
                {group.title}
              </p>
              <div className="space-y-0.5">
                {visible.map((item) => {
                  const active = item.exact
                    ? pathname === item.href
                    : pathname.startsWith(item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setOpen(false)}
                      className={cn(
                        "flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm font-medium transition",
                        active
                          ? "bg-white/10 text-white"
                          : "text-white/65 hover:bg-white/5 hover:text-white",
                      )}
                    >
                      <item.icon className={cn("size-4", active && "text-accent-300")} />
                      {item.label}
                    </Link>
                  );
                })}
              </div>
            </div>
          );
        })}
      </nav>

      <div className="border-t border-white/10 p-3">
        <Link
          href="/"
          className="flex items-center gap-2 rounded-lg px-2.5 py-2 text-sm text-white/70 hover:bg-white/5 hover:text-white"
        >
          <Store className="size-4" /> View storefront
        </Link>
        <form action={logoutAction}>
          <button className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-sm text-white/70 hover:bg-white/5 hover:text-white">
            <LogOut className="size-4" /> Sign out
          </button>
        </form>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-cream-100">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 bg-ink-900 lg:block print:hidden">
        {sidebar}
      </aside>

      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-ink-950/50" onClick={() => setOpen(false)} aria-hidden />
          <aside className="absolute inset-y-0 left-0 w-72 bg-ink-900">{sidebar}</aside>
        </div>
      )}

      <div className="lg:pl-64 print:pl-0">
        <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-ink-100 bg-white/95 px-4 backdrop-blur lg:hidden print:hidden">
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="rounded-lg p-2 text-ink-700 hover:bg-cream-100"
            aria-label="Open admin menu"
          >
            <Menu className="size-5" />
          </button>
          <span className="text-sm font-semibold text-ink-900">Admin console</span>
        </header>
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:py-8">{children}</div>
      </div>
    </div>
  );
}
