"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ChevronDown,
  Heart,
  LayoutGrid,
  LogOut,
  Menu,
  Package,
  Search,
  ShoppingBag,
  User as UserIcon,
  X,
} from "lucide-react";
import { Logo } from "@/components/shop/logo";
import { SearchBar } from "@/components/shop/search-bar";
import { cn } from "@/lib/utils";
import { logoutAction } from "@/actions/auth";

type Category = { id: string; name: string; slug: string };
type HeaderUser = { name: string; email: string; role: string } | null;

const navLinks = [
  { href: "/products", label: "Shop all" },
  { href: "/prescriptions/upload", label: "Upload prescription" },
  { href: "/blog", label: "Health hub" },
  { href: "/contact", label: "Contact" },
];

export function HeaderNav({
  categories,
  user,
  cartCount,
}: {
  categories: Category[];
  user: HeaderUser;
  cartCount: number;
}) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [catOpen, setCatOpen] = useState(false);
  const [mobileSearch, setMobileSearch] = useState(false);
  const pathname = usePathname();

  function closeAll() {
    setMobileOpen(false);
    setCatOpen(false);
  }

  const isStaff = user && user.role !== "CUSTOMER";

  return (
    <>
    <header className="sticky top-0 z-40 border-b border-ink-100/80 bg-white/90 backdrop-blur-xl supports-[backdrop-filter]:bg-white/75">
      <div className="container-page flex h-[4.5rem] items-center gap-3">
        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          className="-ml-1 rounded-full p-2.5 text-ink-700 transition hover:bg-cream-100 lg:hidden"
          aria-label="Open menu"
        >
          <Menu className="size-5" />
        </button>

        <Logo className="shrink-0" />

        <div className="mx-auto hidden max-w-xl flex-1 md:block">
          <SearchBar />
        </div>

        <div className="ml-auto flex items-center gap-0.5 md:gap-1">
          <button
            type="button"
            onClick={() => setMobileSearch((v) => !v)}
            className="rounded-full p-2.5 text-ink-700 transition hover:bg-cream-100 md:hidden"
            aria-label="Search"
          >
            <Search className="size-5" />
          </button>

          {user ? (
            <div className="group relative hidden md:block">
              <button
                type="button"
                className="flex items-center gap-2 rounded-full px-2 py-2 text-sm font-medium text-ink-700 transition hover:bg-cream-100"
              >
                <span className="flex size-7 items-center justify-center rounded-full bg-brand-100 text-xs font-bold text-brand-800">
                  {user.name.slice(0, 1).toUpperCase()}
                </span>
                <span className="max-w-24 truncate">{user.name.split(" ")[0]}</span>
                <ChevronDown className="size-3.5 text-ink-400" />
              </button>
              <div className="invisible absolute right-0 top-full w-60 origin-top-right scale-95 translate-y-1 rounded-2xl border border-ink-100 bg-white p-2 opacity-0 shadow-lift transition-all duration-200 group-hover:visible group-hover:translate-y-0 group-hover:scale-100 group-hover:opacity-100 group-focus-within:visible group-focus-within:translate-y-0 group-focus-within:scale-100 group-focus-within:opacity-100">
                <Link href="/account" className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-cream-100">
                  <UserIcon className="size-4 text-ink-500" /> My account
                </Link>
                <Link href="/account/orders" className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-cream-100">
                  <Package className="size-4 text-ink-500" /> Orders
                </Link>
                <Link href="/account/prescriptions" className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-cream-100">
                  <Heart className="size-4 text-ink-500" /> Prescriptions
                </Link>
                {isStaff && (
                  <Link href="/admin" className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-brand-700 hover:bg-brand-50">
                    <LayoutGrid className="size-4" /> Admin dashboard
                  </Link>
                )}
                <form action={logoutAction} className="border-t border-ink-100 pt-1">
                  <button className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-ink-600 hover:bg-cream-100">
                    <LogOut className="size-4" /> Sign out
                  </button>
                </form>
              </div>
            </div>
          ) : (
            <Link
              href="/login"
              className="hidden items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-ink-700 hover:bg-cream-100 md:flex"
            >
              <UserIcon className="size-5" /> Account
            </Link>
          )}

          <Link
            href="/account/wishlist"
            className="hidden rounded-full p-2.5 text-ink-700 transition hover:bg-cream-100 sm:block"
            aria-label="Wishlist"
          >
            <Heart className="size-5" />
          </Link>

          <Link
            href="/cart"
            className="relative rounded-full p-2.5 text-ink-700 transition hover:bg-cream-100"
            aria-label={`Cart (${cartCount} items)`}
          >
            <ShoppingBag className="size-5" />
            {cartCount > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex min-w-5 items-center justify-center rounded-full bg-brand-700 px-1 text-[10px] font-bold leading-4 text-white">
                {cartCount > 99 ? "99+" : cartCount}
              </span>
            )}
          </Link>
        </div>
      </div>

      {mobileSearch && (
        <div className="container-page pb-3 md:hidden">
          <SearchBar autoFocus onNavigate={() => setMobileSearch(false)} />
        </div>
      )}

      {/* Desktop navigation */}
      <nav className="hidden border-t border-ink-100/70 lg:block">
        <div className="container-page flex h-12 items-center gap-1 text-sm">
          <div
            className="relative"
            onMouseEnter={() => setCatOpen(true)}
            onMouseLeave={() => setCatOpen(false)}
          >
            <button
              type="button"
              onClick={() => setCatOpen((v) => !v)}
              className="flex items-center gap-2 rounded-full bg-brand-700 px-4 py-2 font-semibold text-white shadow-sm transition hover:bg-brand-800"
              aria-expanded={catOpen}
            >
              <LayoutGrid className="size-4" /> Shop by category
              <ChevronDown className={cn("size-3.5 transition-transform", catOpen && "rotate-180")} />
            </button>
            {catOpen && (
              <div className="dropdown-morph absolute left-0 top-full z-50 grid w-[660px] grid-cols-2 gap-1 rounded-2xl border border-ink-100 bg-white p-3 shadow-lift">
                {categories.map((c) => (
                  <Link
                    key={c.id}
                    href={`/categories/${c.slug}`}
                    onClick={closeAll}
                    className="rounded-lg px-3 py-2 text-sm text-ink-700 hover:bg-cream-100 hover:text-brand-800"
                  >
                    {c.name}
                  </Link>
                ))}
                <Link
                  href="/products"
                  onClick={closeAll}
                  className="col-span-2 mt-1 rounded-lg bg-brand-50 px-3 py-2 text-sm font-semibold text-brand-800"
                >
                  Browse all products →
                </Link>
              </div>
            )}
          </div>
          <span className="mx-1 h-5 w-px bg-ink-100" />
          {navLinks.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={cn(
                "relative rounded-full px-3 py-2 font-medium text-ink-600 transition hover:text-ink-900 after:absolute after:bottom-1 after:left-3 after:right-3 after:h-px after:origin-left after:scale-x-0 after:bg-brand-600 after:transition-transform hover:after:scale-x-100",
                pathname === l.href && "text-brand-800",
              )}
            >
              {l.label}
            </Link>
          ))}
        </div>
      </nav>
    </header>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-ink-950/40"
            onClick={closeAll}
            aria-hidden
          />
          <div className="absolute left-0 top-0 flex h-full w-[86%] max-w-sm flex-col rounded-r-3xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-ink-100 px-4 py-3">
              <Logo />
              <button
                type="button"
                onClick={closeAll}
                className="rounded-lg p-2 text-ink-600 hover:bg-cream-100"
                aria-label="Close menu"
              >
                <X className="size-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-4 py-4">
              {user ? (
                <div className="mb-4 rounded-lg bg-cream-100 p-3">
                  <p className="text-sm font-semibold text-ink-900">{user.name}</p>
                  <p className="truncate text-xs text-ink-500">{user.email}</p>
                  <div className="mt-2 flex gap-3 text-xs font-medium">
                    <Link href="/account" onClick={closeAll} className="text-brand-700">Account</Link>
                    {isStaff && (
                      <Link href="/admin" onClick={closeAll} className="text-brand-700">Admin</Link>
                    )}
                  </div>
                </div>
              ) : (
                <div className="mb-4 grid grid-cols-2 gap-2">
                  <Link
                    href="/login"
                    onClick={closeAll}
                    className="rounded-lg border border-ink-200 py-2 text-center text-sm font-semibold text-ink-800"
                  >
                    Sign in
                  </Link>
                  <Link
                    href="/register"
                    onClick={closeAll}
                    className="rounded-lg bg-brand-700 py-2 text-center text-sm font-semibold text-white"
                  >
                    Register
                  </Link>
                </div>
              )}

              <p className="eyebrow mb-2">Categories</p>
              <div className="space-y-0.5">
                {categories.map((c) => (
                  <Link
                    key={c.id}
                    href={`/categories/${c.slug}`}
                    onClick={closeAll}
                    className="block rounded-lg px-3 py-2 text-sm text-ink-700 hover:bg-cream-100"
                  >
                    {c.name}
                  </Link>
                ))}
              </div>

              <p className="eyebrow mb-2 mt-5">Explore</p>
              <div className="space-y-0.5">
                {[
                  { href: "/products", label: "Shop all products" },
                  ...navLinks.filter((l) => l.href !== "/products"),
                ].map((l) => (
                  <Link
                    key={l.href}
                    href={l.href}
                    onClick={closeAll}
                    className="block rounded-lg px-3 py-2 text-sm text-ink-700 hover:bg-cream-100"
                  >
                    {l.label}
                  </Link>
                ))}
                <Link href="/account/wishlist" onClick={closeAll} className="block rounded-lg px-3 py-2 text-sm text-ink-700 hover:bg-cream-100">
                  My wishlist
                </Link>
              </div>
            </div>
            {user && (
              <form action={logoutAction} className="border-t border-ink-100 p-4">
                <button className="flex w-full items-center justify-center gap-2 rounded-lg border border-ink-200 py-2 text-sm font-medium text-ink-700">
                  <LogOut className="size-4" /> Sign out
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}
