import Link from "next/link";
import Image from "next/image";
import { unstable_cache } from "next/cache";
import { Prisma } from "@prisma/client";
import {
  ArrowRight,
  Baby,
  BadgeCheck,
  Check,
  Clock,
  Cross,
  Droplets,
  Flower2,
  HeartPulse,
  Leaf,
  Lock,
  MessageCircle,
  Pill,
  Plus,
  Quote,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Star,
  Stethoscope,
  Truck,
  Upload,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { prisma } from "@/lib/db";
import { buttonVariants } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { ProductCardData } from "@/components/shop/product-card";
import { FeaturedTabs } from "@/components/shop/featured-tabs";
import { TiltCard } from "@/components/ui/tilt-card";
import { NumberPop } from "@/components/ui/number-pop";
import { whatsappLink } from "@/lib/site";
import { cn } from "@/lib/utils";

const productInclude = {
  images: { orderBy: { position: "asc" as const }, take: 1 },
  category: { select: { name: true } },
  brand: { select: { name: true } },
};

type HomeProduct = Prisma.ProductGetPayload<{ include: typeof productInclude }>;

const CATEGORY_ICON: Record<string, LucideIcon> = {
  "prescription-medicines": Pill,
  "over-the-counter": HeartPulse,
  "vitamins-supplements": Sparkles,
  "personal-care": Droplets,
  "skincare-beauty": Flower2,
  "baby-mother-care": Baby,
  "medical-equipment": Stethoscope,
  "first-aid": Cross,
  wellness: Leaf,
  "health-essentials": ShieldCheck,
};

function toCard(p: HomeProduct): ProductCardData {
  return {
    id: p.id,
    name: p.name,
    slug: p.slug,
    price: Number(p.price),
    compareAtPrice: p.compareAtPrice ? Number(p.compareAtPrice) : null,
    stockQuantity: p.stockQuantity,
    requiresPrescription: p.requiresPrescription,
    isFeatured: p.isFeatured,
    isBestSeller: p.isBestSeller,
    images: p.images.map((i) => ({ url: i.url, alt: i.alt })),
    category: p.category,
    brand: p.brand,
  };
}

const loadHomeData = unstable_cache(
  async () => {
    const [categories, bestSellers, offers, newest, posts, reviews] =
      await Promise.all([
        prisma.category.findMany({
          where: { isActive: true },
          orderBy: { position: "asc" },
          take: 8,
          select: {
            id: true,
            name: true,
            slug: true,
            image: true,
            description: true,
          },
        }),
        prisma.product.findMany({
          where: { isActive: true, deletedAt: null, isBestSeller: true },
          include: productInclude,
          orderBy: { createdAt: "desc" },
          take: 8,
        }),
        prisma.product.findMany({
          where: {
            isActive: true,
            deletedAt: null,
            compareAtPrice: { not: null },
          },
          include: productInclude,
          orderBy: { updatedAt: "desc" },
          take: 8,
        }),
        prisma.product.findMany({
          where: { isActive: true, deletedAt: null },
          include: productInclude,
          orderBy: { createdAt: "desc" },
          take: 8,
        }),
        prisma.blogPost.findMany({
          where: { isPublished: true },
          orderBy: { publishedAt: "desc" },
          take: 3,
          select: {
            slug: true,
            title: true,
            excerpt: true,
            coverImage: true,
            author: true,
          },
        }),
        prisma.review.findMany({
          where: { isApproved: true },
          orderBy: { createdAt: "desc" },
          take: 3,
          select: {
            id: true,
            name: true,
            rating: true,
            title: true,
            body: true,
            product: { select: { name: true, slug: true } },
          },
        }),
      ]);

    return {
      categories,
      bestSellers: bestSellers.map(toCard),
      offers: offers.map(toCard),
      newest: newest.map(toCard),
      posts,
      reviews,
    };
  },
  ["home-data"],
  { revalidate: 60, tags: ["home"] },
);

function SectionHeading({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow: string;
  title: string;
  description?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div className="max-w-2xl">
        <p className="eyebrow">{eyebrow}</p>
        <h2 className="display mt-2 text-3xl font-semibold tracking-tight text-ink-900 sm:text-4xl">
          {title}
        </h2>
        {description && (
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-ink-500">
            {description}
          </p>
        )}
      </div>
      {action}
    </div>
  );
}

export default async function HomePage() {
  const { categories, bestSellers, offers, newest, posts, reviews } =
    await loadHomeData();

  return (
    <>
      {/* HERO */}
      <section className="container-page pt-5 sm:pt-8">
        <div className="relative overflow-hidden rounded-[2rem] border border-white/70 bg-gradient-to-br from-brand-50 via-white to-accent-50 px-5 py-10 shadow-soft sm:px-10 sm:py-14 lg:px-14">
          <span className="organic-blob -left-24 -top-24 size-80 bg-accent-300/50" />
          <span
            className="organic-blob -bottom-32 right-1/4 size-96 bg-brand-200/60"
            style={{ animationDelay: "-6s" }}
          />

          <div className="relative grid items-center gap-12 lg:grid-cols-[1.05fr_0.95fr]">
            <div>
              <span className="animate-fade-up inline-flex items-center gap-2 rounded-full border border-brand-200/70 bg-white/80 px-3 py-1.5 text-xs font-semibold text-brand-700 shadow-sm backdrop-blur">
                <span className="relative flex size-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent-400 opacity-70" />
                  <span className="relative inline-flex size-2 rounded-full bg-accent-500" />
                </span>
                <span className="shimmer-text font-semibold">Pharmacist-verified</span>
                <span className="hidden text-ink-300 sm:inline">·</span>
                <span className="hidden sm:inline">Kenya-wide delivery</span>
              </span>

              <h1 className="display mt-6 text-[2.75rem] font-black leading-[0.98] tracking-tight text-ink-900 sm:text-6xl xl:text-7xl">
                <span
                  className="animate-fade-up block"
                  style={{ animationDelay: "60ms" }}
                >
                  Your health,
                </span>
                <span
                  className="animate-fade-up block"
                  style={{ animationDelay: "140ms" }}
                >
                  delivered with{" "}
                  <span className="relative inline-block text-brand-700">
                    care.
                    <svg
                      viewBox="0 0 120 12"
                      className="absolute -bottom-2 left-0 h-2 w-full text-accent-400"
                      preserveAspectRatio="none"
                      aria-hidden
                    >
                      <path
                        d="M2 9c30-6 60-7 116-3"
                        stroke="currentColor"
                        strokeWidth="4"
                        fill="none"
                        strokeLinecap="round"
                      />
                    </svg>
                  </span>
                </span>
              </h1>

              <p
                className="animate-fade-up mt-6 max-w-lg text-base leading-relaxed text-ink-600 sm:text-lg"
                style={{ animationDelay: "220ms" }}
              >
                Shop genuine medicines, vitamins and home-health essentials.
                Upload a prescription for pharmacist review and pay securely
                with M-Pesa — delivered to your door.
              </p>

              <div
                className="animate-fade-up mt-8 flex flex-wrap items-center gap-3"
                style={{ animationDelay: "300ms" }}
              >
                <Link
                  href="/products"
                  className={cn(
                    buttonVariants({ size: "lg" }),
                    "icon-swap group relative overflow-hidden rounded-full px-7 shadow-lg shadow-brand-700/20",
                  )}
                >
                  <span className="icon-a inline-flex items-center gap-2">
                    <ShoppingBag className="size-5" /> Shop now
                  </span>
                  <span className="icon-b inline-flex items-center gap-2">
                    Browse products <ArrowRight className="size-5" />
                  </span>
                </Link>
                <Link
                  href="/prescriptions/upload"
                  className={cn(
                    buttonVariants({ variant: "outline", size: "lg" }),
                    "learn-more rounded-full bg-white/70 px-6 backdrop-blur",
                  )}
                >
                  <Upload className="size-5" /> Upload prescription
                  <ArrowRight className="arrow size-4" />
                </Link>
              </div>

              <div
                className="animate-fade-up mt-8 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-ink-500"
                style={{ animationDelay: "380ms" }}
              >
                <span className="flex items-center gap-1.5">
                  <ShieldCheck className="size-4 text-brand-600" /> Licensed pharmacy
                </span>
                <span className="flex items-center gap-1.5">
                  <Lock className="size-4 text-brand-600" /> Private prescriptions
                </span>
                <span className="flex items-center gap-1.5">
                  <Truck className="size-4 text-brand-600" /> Nationwide delivery
                </span>
              </div>

              <div
                className="animate-fade-up mt-9 grid max-w-md grid-cols-3 gap-4 border-t border-ink-100/80 pt-6"
                style={{ animationDelay: "460ms" }}
              >
                {[
                  { value: 100, suffix: "%", label: "Genuine products" },
                  { value: 3, suffix: " steps", label: "Prescription review" },
                  { value: 1, suffix: "–2 days", label: "Countrywide delivery" },
                ].map((stat) => (
                  <div key={stat.label}>
                    <p className="display text-2xl font-semibold text-brand-800 sm:text-3xl">
                      <NumberPop value={stat.value} suffix={stat.suffix} />
                    </p>
                    <p className="mt-1 text-[11px] leading-tight text-ink-500">
                      {stat.label}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Visual */}
            <div className="relative mx-auto w-full max-w-[500px]">
              <TiltCard className="relative">
                <div className="relative aspect-[4/4.5] overflow-hidden rounded-[2rem] border border-white/80 bg-brand-100 shadow-lift">
                  <Image
                    src="https://images.unsplash.com/photo-1594824476967-48c8b964273f?auto=format&fit=crop&w=1100&q=80"
                    alt="Pharmacist ready to help with your medication"
                    fill
                    priority
                    sizes="(max-width: 1024px) 90vw, 45vw"
                    className="object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-brand-950/45 via-transparent to-transparent" />

                  <div className="absolute left-4 top-4 flex items-center gap-2 rounded-full bg-white/90 px-3 py-1.5 text-[11px] font-semibold text-ink-800 shadow-sm backdrop-blur">
                    <Image
                      src="/brand/getmo-mark.png"
                      alt=""
                      width={28}
                      height={18}
                      className="h-4 w-auto"
                    />
                    Getmo Homecare
                  </div>

                  <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between rounded-2xl bg-white/90 p-3 shadow-soft backdrop-blur">
                    <div className="flex items-center gap-2.5">
                      <span className="flex size-9 items-center justify-center rounded-full bg-accent-100 text-accent-800">
                        <Stethoscope className="size-4" />
                      </span>
                      <div>
                        <p className="text-xs font-semibold text-ink-900">
                          Pharmacist review
                        </p>
                        <p className="text-[10px] text-ink-500">
                          Prescriptions verified privately
                        </p>
                      </div>
                    </div>
                    <Badge variant="success" className="shrink-0">
                      Verified
                    </Badge>
                  </div>
                </div>
              </TiltCard>

              <div className="animate-float absolute -right-2 top-8 rounded-2xl border border-ink-100 bg-white px-4 py-3 shadow-lift sm:-right-5">
                <p className="text-[10px] font-medium text-ink-500">Pay securely with</p>
                <p className="text-sm font-black tracking-tight text-emerald-700">
                  M-Pesa
                </p>
              </div>

              <div
                className="animate-float absolute -left-2 bottom-24 rounded-2xl border border-ink-100 bg-white px-4 py-3 shadow-lift sm:-left-6"
                style={{ animationDelay: "-3s" }}
              >
                <div className="flex items-center gap-2">
                  <span className="flex size-8 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                    <Check className="size-4" />
                  </span>
                  <div>
                    <p className="text-xs font-semibold text-ink-900">Same-day dispatch</p>
                    <p className="text-[10px] text-ink-500">Within Nairobi</p>
                  </div>
                </div>
              </div>

            </div>
          </div>
        </div>
      </section>

      {/* CATEGORIES */}
      <section className="container-page py-14 sm:py-20">
        <SectionHeading
          eyebrow="Shop by category"
          title="Everything for everyday health"
          description="From prescription medicines to daily wellness — organised so you can find what you need quickly."
          action={
            <Link
              href="/products"
              className="learn-more hidden items-center gap-1.5 text-sm font-semibold text-brand-700 hover:underline sm:flex"
            >
              All products <ArrowRight className="arrow size-4" />
            </Link>
          }
        />

        <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-4">
          {categories.map((category, index) => {
            const Icon = CATEGORY_ICON[category.slug] ?? Pill;
            const accent = index === 0;
            return (
              <Link
                key={category.id}
                href={`/categories/${category.slug}`}
                className={cn(
                  "card-hover-lift group relative overflow-hidden rounded-2xl border p-5",
                  accent
                    ? "border-brand-900 bg-brand-900 text-white"
                    : "border-ink-100 bg-white",
                )}
              >
                <span
                  className={cn(
                    "pointer-events-none absolute -right-1 -top-5 text-[64px] font-black leading-none tracking-tighter",
                    accent ? "text-white/10" : "text-brand-50",
                  )}
                >
                  {String(index + 1).padStart(2, "0")}
                </span>

                <span
                  className={cn(
                    "relative flex size-11 items-center justify-center rounded-full",
                    accent
                      ? "bg-white/10 text-accent-200"
                      : "bg-brand-50 text-brand-700",
                  )}
                >
                  <Icon className="size-5" />
                </span>

                <h3
                  className={cn(
                    "relative mt-4 text-sm font-semibold leading-snug",
                    accent ? "text-white" : "text-ink-900",
                  )}
                >
                  {category.name}
                </h3>
                <p
                  className={cn(
                    "relative mt-1.5 line-clamp-2 text-xs leading-relaxed",
                    accent ? "text-brand-100/80" : "text-ink-500",
                  )}
                >
                  {category.description}
                </p>
                <span
                  className={cn(
                    "learn-more relative mt-4 inline-flex items-center gap-1 text-[11px] font-semibold",
                    accent ? "text-accent-200" : "text-brand-700",
                  )}
                >
                  Shop now <ArrowRight className="arrow size-3.5" />
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* FEATURED PRODUCTS */}
      <section className="border-y border-ink-100/80 bg-white py-14 sm:py-20">
        <div className="container-page">
          <SectionHeading
            eyebrow="Featured products"
            title="Pharmacist picks, ready to ship"
            description="Popular essentials, fresh arrivals and current promotions — all in one place."
          />
          <FeaturedTabs
            popular={bestSellers}
            newArrivals={newest}
            offers={offers}
          />
        </div>
      </section>

      {/* PRESCRIPTION BAND */}
      <section className="container-page py-14 sm:py-20">
        <div className="group relative overflow-hidden rounded-[2rem] bg-brand-900 px-6 py-10 text-white sm:px-10 sm:py-12">
          <span className="organic-blob -right-20 -top-24 size-80 bg-accent-400/20" />
          <span className="absolute -bottom-10 left-1/3 size-40 rounded-full bg-brand-700/60 blur-3xl" />
          <span className="gooey-plus absolute right-8 top-8 flex size-16 items-center justify-center rounded-2xl bg-accent-400/15 text-accent-300 opacity-0 transition-all duration-500 group-hover:scale-110 group-hover:opacity-100 sm:right-14 sm:top-12">
            <Plus className="size-9" />
          </span>

          <div className="relative grid items-center gap-10 lg:grid-cols-[1.1fr_0.9fr]">
            <div>
              <Badge
                variant="accent"
                className="border-accent-300/30 bg-accent-400/15 text-accent-200"
              >
                Prescription care
              </Badge>
              <h2 className="display mt-4 max-w-xl text-3xl font-semibold leading-tight sm:text-4xl">
                Have a prescription? We&apos;ll take it from here.
              </h2>
              <p className="mt-4 max-w-lg text-sm leading-relaxed text-brand-100">
                Upload a photo or PDF. A licensed pharmacist reviews it
                privately, confirms your medicines and contacts you if anything
                is unclear. Prescription-only items are dispensed only after
                approval.
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Link
                  href="/prescriptions/upload"
                  className={cn(
                    buttonVariants({ variant: "accent", size: "lg" }),
                    "learn-more rounded-full",
                  )}
                >
                  <Upload className="size-5" /> Upload prescription
                  <ArrowRight className="arrow size-4" />
                </Link>
                <a
                  href={whatsappLink(
                    "Hello Getmo, I need help with a prescription.",
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={cn(
                    buttonVariants({
                      variant: "outline",
                      size: "lg",
                      className:
                        "rounded-full border-white/25 bg-transparent text-white hover:border-white/40 hover:bg-white/10",
                    }),
                  )}
                >
                  <MessageCircle className="size-5" /> Ask a pharmacist
                </a>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-3 lg:gap-4">
              {[
                {
                  icon: Upload,
                  step: "01",
                  title: "Upload",
                  text: "Photo or PDF, stored privately.",
                },
                {
                  icon: Stethoscope,
                  step: "02",
                  title: "Review",
                  text: "A pharmacist verifies your script.",
                },
                {
                  icon: Truck,
                  step: "03",
                  title: "Deliver",
                  text: "Approve and we dispatch to you.",
                },
              ].map((s) => (
                <div
                  key={s.step}
                  className="rounded-2xl border border-white/10 bg-white/5 p-4 transition hover:-translate-y-1 hover:bg-white/10"
                >
                  <div className="flex items-center justify-between">
                    <s.icon className="size-5 text-accent-300" />
                    <span className="text-xs font-bold text-white/35">
                      {s.step}
                    </span>
                  </div>
                  <p className="mt-3 text-sm font-semibold">{s.title}</p>
                  <p className="mt-1 text-xs leading-relaxed text-brand-100">
                    {s.text}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* TRUST & CONVENIENCE */}
      <section className="border-y border-ink-100/80 bg-white py-14 sm:py-20">
        <div className="container-page grid items-center gap-12 lg:grid-cols-2">
          <div className="relative">
            <TiltCard>
              <div className="relative aspect-[4/3.4] overflow-hidden rounded-[2rem] bg-cream-100 shadow-lift">
                <Image
                  src="https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&w=1100&q=80"
                  alt="Getmo pharmacy professional ready to help"
                  fill
                  sizes="(max-width: 1024px) 90vw, 45vw"
                  className="object-cover object-[center_18%]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-brand-950/40 via-transparent to-transparent" />
              </div>
            </TiltCard>

            <div className="absolute -bottom-5 left-4 flex items-center gap-3 rounded-2xl border border-ink-100 bg-white p-3.5 shadow-lift sm:left-8">
              <span className="flex size-10 items-center justify-center rounded-full bg-brand-50 text-brand-700">
                <BadgeCheck className="size-5" />
              </span>
              <div>
                <p className="text-xs font-semibold text-ink-900">
                  Pharmacist-led care
                </p>
                <p className="text-[10px] text-ink-500">Licensed professionals</p>
              </div>
            </div>

            <div className="absolute -right-2 top-6 rounded-2xl border border-ink-100 bg-white px-3.5 py-2.5 shadow-lift sm:right-4">
              <div className="flex items-center gap-1 text-amber-400">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className="size-3.5 fill-current" />
                ))}
              </div>
              <p className="mt-1 text-[10px] font-medium text-ink-500">
                Loved by Kenyan households
              </p>
            </div>

            <div className="stack-fan absolute -bottom-6 right-2 hidden items-end sm:flex">
              {[
                { icon: Pill, label: "Rx" },
                { icon: Stethoscope, label: "Care" },
                { icon: Truck, label: "Ship" },
              ].map((item, i) => (
                <div
                  key={item.label}
                  className="stack-item relative -ml-5 flex h-20 w-16 flex-col items-center justify-center rounded-xl border-4 border-white bg-white shadow-lift first:ml-0"
                  style={{ zIndex: 3 - i }}
                >
                  <item.icon className="size-5 text-brand-700" />
                  <span className="mt-1 text-[9px] font-semibold text-ink-600">
                    {item.label}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div>
            <p className="eyebrow">Trust &amp; convenience</p>
            <h2 className="display mt-2 text-3xl font-semibold tracking-tight text-ink-900 sm:text-4xl">
              Care you can count on, delivered to your door
            </h2>
            <p className="mt-3 max-w-lg text-sm leading-relaxed text-ink-500">
              We combine a licensed pharmacy team with a checkout built for
              Kenya — secure M-Pesa payments, private prescriptions and reliable
              delivery.
            </p>

            <div className="mt-7 grid gap-3 sm:grid-cols-2">
              {[
                {
                  icon: Truck,
                  title: "Fast delivery",
                  text: "Same-day dispatch in Nairobi, 1–2 days countrywide.",
                },
                {
                  icon: MessageCircle,
                  title: "Pharmacist support",
                  text: "Real people on WhatsApp for product and prescription help.",
                },
                {
                  icon: Lock,
                  title: "Secure payments",
                  text: "M-Pesa STK push, verified server-side. Cards coming soon.",
                },
                {
                  icon: ShieldCheck,
                  title: "Authentic products",
                  text: "Sourced from trusted suppliers and stored correctly.",
                },
              ].map((f) => (
                <div
                  key={f.title}
                  className="card-hover-lift rounded-2xl border border-ink-100 bg-white p-4"
                >
                  <span className="flex size-10 items-center justify-center rounded-full bg-accent-100 text-accent-800">
                    <f.icon className="size-5" />
                  </span>
                  <h3 className="mt-3 text-sm font-semibold text-ink-900">
                    {f.title}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-ink-500">
                    {f.text}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-6 flex items-center justify-between gap-4 rounded-2xl bg-cream-100 p-4">
              <div className="flex items-center gap-3">
                <div className="avatar-stack flex -space-x-2">
                  {["A", "B", "W"].map((initial, i) => (
                    <span
                      key={initial}
                      className={cn(
                        "flex size-9 items-center justify-center rounded-full border-2 border-cream-100 text-[11px] font-bold text-white",
                        i === 0 && "bg-brand-700",
                        i === 1 && "bg-accent-600",
                        i === 2 && "bg-ink-700",
                      )}
                    >
                      {initial}
                    </span>
                  ))}
                </div>
                <div>
                  <p className="text-xs font-semibold text-ink-900">
                    Our pharmacy team
                  </p>
                  <p className="text-[10px] text-ink-500">
                    Ready to help with your order
                  </p>
                </div>
              </div>
              <Link
                href="/contact"
                className="learn-more inline-flex items-center gap-1.5 text-xs font-semibold text-brand-700 hover:underline"
              >
                Talk to us <ArrowRight className="arrow size-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* REVIEWS */}
      {reviews.length > 0 && (
        <section className="container-page py-14 sm:py-20">
          <SectionHeading
            eyebrow="Customer feedback"
            title="Trusted by Kenyan households"
            description="Real reviews from customers who ordered through Getmo Homecare."
          />
          <div className="grid gap-4 md:grid-cols-3">
            {reviews.map((r) => (
              <figure
                key={r.id}
                className="card-hover-lift relative rounded-2xl border border-ink-100 bg-white p-6 shadow-soft"
              >
                <Quote className="absolute right-5 top-5 size-8 text-brand-50" />
                <div className="flex items-center gap-0.5 text-amber-400">
                  {Array.from({ length: r.rating }).map((_, i) => (
                    <Star key={i} className="size-4 fill-current" />
                  ))}
                </div>
                {r.title && (
                  <p className="mt-3 text-sm font-semibold text-ink-900">
                    {r.title}
                  </p>
                )}
                {r.body && (
                  <blockquote className="mt-1.5 text-sm leading-relaxed text-ink-600">
                    “{r.body}”
                  </blockquote>
                )}
                <figcaption className="mt-5 flex items-center gap-2 text-xs text-ink-500">
                  <span className="flex size-7 items-center justify-center rounded-full bg-brand-100 text-[10px] font-bold text-brand-800">
                    {r.name.slice(0, 1)}
                  </span>
                  {r.name} ·{" "}
                  <Link
                    href={`/products/${r.product.slug}`}
                    className="text-brand-700 hover:underline"
                  >
                    {r.product.name}
                  </Link>
                </figcaption>
              </figure>
            ))}
          </div>
        </section>
      )}

      {/* BLOG */}
      {posts.length > 0 && (
        <section className="border-y border-ink-100/80 bg-white py-14 sm:py-20">
          <div className="container-page">
            <SectionHeading
              eyebrow="Health hub"
              title="Practical health reads"
              description="Clear, evidence-informed articles from our pharmacy team."
              action={
                <Link
                  href="/blog"
                  className="learn-more hidden items-center gap-1.5 text-sm font-semibold text-brand-700 hover:underline sm:flex"
                >
                  All articles <ArrowRight className="arrow size-4" />
                </Link>
              }
            />
            <div className="grid gap-4 md:grid-cols-3">
              {posts.map((p) => (
                <Link
                  key={p.slug}
                  href={`/blog/${p.slug}`}
                  className="card-hover-lift group overflow-hidden rounded-2xl border border-ink-100 bg-white"
                >
                  <div className="relative aspect-[16/9] overflow-hidden bg-cream-100">
                    {p.coverImage ? (
                      <Image
                        src={p.coverImage}
                        alt=""
                        fill
                        sizes="(max-width: 768px) 100vw, 33vw"
                        className="object-cover transition duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-brand-200">
                        <Leaf className="size-10" />
                      </div>
                    )}
                  </div>
                  <div className="p-5">
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-brand-600">
                      {p.author}
                    </p>
                    <h3 className="mt-1.5 line-clamp-2 text-sm font-semibold text-ink-900 group-hover:text-brand-800">
                      {p.title}
                    </h3>
                    <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-ink-500">
                      {p.excerpt}
                    </p>
                    <span className="learn-more mt-3 inline-flex items-center gap-1 text-[11px] font-semibold text-brand-700">
                      Read article <ArrowRight className="arrow size-3" />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* SUPPORT / OFFER */}
      <section className="container-page py-14 sm:py-20">
        <div className="grid gap-4 md:grid-cols-2">
          <div className="card-hover-lift rounded-[2rem] border border-ink-100 bg-white p-7">
            <span className="flex size-11 items-center justify-center rounded-full bg-emerald-50 text-emerald-700">
              <HeartPulse className="size-5" />
            </span>
            <h2 className="display mt-4 text-2xl font-semibold text-ink-900">
              Need help choosing?
            </h2>
            <p className="mt-2 text-sm text-ink-500">
              Talk to a pharmacist on WhatsApp for guidance on products,
              prescriptions and delivery. We&apos;re here to help.
            </p>
            <a
              href={whatsappLink(
                "Hello Getmo, I need help choosing a product.",
              )}
              target="_blank"
              rel="noopener noreferrer"
              className={cn(
                buttonVariants({ variant: "dark" }),
                "learn-more mt-5 rounded-full",
              )}
            >
              <MessageCircle className="size-4" /> Chat on WhatsApp
              <ArrowRight className="arrow size-4" />
            </a>
          </div>

          <div className="relative overflow-hidden rounded-[2rem] bg-accent-400 p-7 text-ink-950">
            <span className="organic-blob -right-10 -top-16 size-56 bg-white/40" />
            <Sparkles className="relative size-6" />
            <h2 className="display relative mt-4 text-2xl font-semibold">
              Save on your first order
            </h2>
            <p className="relative mt-2 text-sm text-ink-950/70">
              Use code{" "}
              <span className="rounded bg-ink-950/10 px-1.5 py-0.5 font-mono font-bold">
                WELCOME10
              </span>{" "}
              for 10% off orders over KSh 1,000.
            </p>
            <Link
              href="/products"
              className={cn(
                buttonVariants({ variant: "dark" }),
                "learn-more relative mt-5 rounded-full bg-ink-950 hover:bg-ink-800",
              )}
            >
              Start shopping <ArrowRight className="arrow size-4" />
            </Link>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 rounded-2xl border border-ink-100 bg-white px-5 py-4 text-[11px] font-medium text-ink-500">
          <span className="flex items-center gap-1.5">
            <Clock className="size-3.5 text-brand-600" /> Same-day dispatch before 3pm
          </span>
          <span className="flex items-center gap-1.5">
            <Truck className="size-3.5 text-brand-600" /> Countrywide courier
          </span>
          <span className="flex items-center gap-1.5">
            <Lock className="size-3.5 text-brand-600" /> Server-verified totals
          </span>
          <span className="flex items-center gap-1.5">
            <ShieldCheck className="size-3.5 text-brand-600" /> Pharmacist-approved Rx
          </span>
        </div>
      </section>
    </>
  );
}
