import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  BadgeCheck,
  Clock,
  FileCheck2,
  HeartPulse,
  Leaf,
  Lock,
  MessageCircle,
  Pill,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Star,
  Stethoscope,
  Truck,
  Upload,
} from "lucide-react";
import { unstable_cache } from "next/cache";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { buttonVariants } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ProductCard, type ProductCardData } from "@/components/shop/product-card";
import { whatsappLink } from "@/lib/site";
import { cn } from "@/lib/utils";

const productInclude = {
  images: { orderBy: { position: "asc" as const }, take: 1 },
  category: { select: { name: true } },
  brand: { select: { name: true } },
};

type HomeProduct = Prisma.ProductGetPayload<{ include: typeof productInclude }>;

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
    const [categories, featured, bestSellers, offers, posts, reviews] =
      await Promise.all([
        prisma.category.findMany({
          where: { isActive: true },
          orderBy: { position: "asc" },
          take: 8,
          select: { id: true, name: true, slug: true, image: true, description: true },
        }),
        prisma.product.findMany({
          where: { isActive: true, deletedAt: null, isFeatured: true },
          include: productInclude,
          orderBy: { createdAt: "desc" },
          take: 8,
        }),
        prisma.product.findMany({
          where: { isActive: true, deletedAt: null, isBestSeller: true },
          include: productInclude,
          orderBy: { createdAt: "desc" },
          take: 4,
        }),
        prisma.product.findMany({
          where: {
            isActive: true,
            deletedAt: null,
            compareAtPrice: { not: null },
          },
          include: productInclude,
          orderBy: { updatedAt: "desc" },
          take: 3,
        }),
        prisma.blogPost.findMany({
          where: { isPublished: true },
          orderBy: { publishedAt: "desc" },
          take: 3,
          select: { slug: true, title: true, excerpt: true, coverImage: true, author: true },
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
      featured: featured.map(toCard),
      bestSellers: bestSellers.map(toCard),
      offers: offers.map(toCard),
      posts,
      reviews,
    };
  },
  ["home-data"],
  { revalidate: 60, tags: ["home"] },
);

export default async function HomePage() {
  const { categories, featured, bestSellers, offers, posts, reviews } =
    await loadHomeData();

  const featuredData = featured;
  const offersData = offers;
  const bestData = bestSellers;

  return (
    <>
      {/* HERO */}
      <section className="relative overflow-hidden border-b border-ink-100 bg-cream-100">
        <div className="container-page grid items-center gap-10 py-12 lg:grid-cols-2 lg:py-20">
          <div className="animate-fade-up">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-brand-200 bg-white px-3 py-1 text-xs font-semibold text-brand-700">
              <BadgeCheck className="size-4 text-accent-600" />
              Licensed pharmacy · Pharmacist-verified
            </div>
            <h1 className="display text-[2.6rem] font-black leading-[1.05] text-ink-900 sm:text-6xl">
              Your health,
              <br />
              delivered with{" "}
              <span className="text-brand-700">care.</span>
            </h1>
            <p className="mt-5 max-w-lg text-base leading-relaxed text-ink-600 sm:text-lg">
              Shop trusted medicines, vitamins and home-health essentials.
              Upload your prescription for pharmacist review and pay securely
              with M-Pesa — delivered to your door across Kenya.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link
                href="/products"
                className={cn(buttonVariants({ size: "lg" }), "shadow-soft")}
              >
                <ShoppingBag className="size-5" /> Shop medicines
              </Link>
              <Link
                href="/prescriptions/upload"
                className={buttonVariants({ variant: "outline", size: "lg" })}
              >
                <Upload className="size-5" /> Upload prescription
              </Link>
            </div>
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 text-xs font-medium text-ink-500">
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="size-4 text-brand-600" /> Registered pharmacists
              </span>
              <span className="flex items-center gap-1.5">
                <Lock className="size-4 text-brand-600" /> Private prescriptions
              </span>
              <span className="flex items-center gap-1.5">
                <Truck className="size-4 text-brand-600" /> Nationwide delivery
              </span>
            </div>
          </div>

          <div className="relative">
            <div className="relative mx-auto aspect-[4/3.4] w-full max-w-lg overflow-hidden rounded-2xl bg-brand-100 shadow-lift">
              <Image
                src="https://images.unsplash.com/photo-1584982751601-97dcc096659c?auto=format&fit=crop&w=1100&q=80"
                alt="Healthcare professional preparing medication"
                fill
                priority
                sizes="(max-width: 1024px) 90vw, 45vw"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-ink-950/35 via-transparent to-transparent" />
            </div>

            <div className="absolute -left-2 bottom-6 w-52 rounded-xl border border-ink-100 bg-white p-3.5 shadow-lift sm:left-2">
              <div className="flex items-center gap-2">
                <span className="flex size-9 items-center justify-center rounded-full bg-accent-100 text-accent-700">
                  <Stethoscope className="size-5" />
                </span>
                <div>
                  <p className="text-xs font-semibold text-ink-900">Pharmacist review</p>
                  <p className="text-[11px] text-ink-500">Prescriptions verified</p>
                </div>
              </div>
            </div>

            <div className="absolute -right-1 top-6 rounded-xl border border-ink-100 bg-white px-4 py-3 shadow-lift sm:right-3">
              <p className="text-[11px] font-medium text-ink-500">Pay with</p>
              <p className="text-sm font-bold text-emerald-700">M-Pesa</p>
            </div>
          </div>
        </div>

        <div className="border-t border-ink-100 bg-white">
          <div className="container-page grid grid-cols-2 gap-4 py-5 sm:grid-cols-4">
            {[
              { icon: ShieldCheck, title: "Licensed & trusted", text: "Registered pharmacy support" },
              { icon: Truck, title: "Same-day Nairobi", text: "Countrywide courier" },
              { icon: Lock, title: "Private & secure", text: "Health data protected" },
              { icon: MessageCircle, title: "Real people", text: "Pharmacist on WhatsApp" },
            ].map((f) => (
              <div key={f.title} className="flex items-center gap-3">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-brand-50 text-brand-700">
                  <f.icon className="size-5" />
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-ink-900">{f.title}</p>
                  <p className="truncate text-xs text-ink-500">{f.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CATEGORIES */}
      <section className="container-page py-14">
        <div className="mb-7 flex items-end justify-between gap-4">
          <div>
            <p className="eyebrow">Shop by category</p>
            <h2 className="display mt-1.5 text-3xl font-semibold text-ink-900 sm:text-4xl">
              Everything for everyday health
            </h2>
          </div>
          <Link
            href="/products"
            className="hidden items-center gap-1 text-sm font-semibold text-brand-700 hover:underline sm:flex"
          >
            All products <ArrowRight className="size-4" />
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {categories.map((c) => (
            <Link
              key={c.id}
              href={`/categories/${c.slug}`}
              className="group relative overflow-hidden rounded-xl border border-ink-100 bg-white p-4 transition hover:border-brand-200 hover:shadow-soft"
            >
              <div className="mb-3 flex items-center justify-between">
                <span className="flex size-10 items-center justify-center rounded-full bg-brand-50 text-brand-700">
                  <Pill className="size-5" />
                </span>
                <ArrowRight className="size-4 text-ink-300 transition group-hover:translate-x-0.5 group-hover:text-brand-600" />
              </div>
              <p className="text-sm font-semibold text-ink-900">{c.name}</p>
              <p className="mt-1 line-clamp-2 text-xs text-ink-500">
                {c.description}
              </p>
            </Link>
          ))}
        </div>
      </section>

      {/* FEATURED */}
      <section className="border-y border-ink-100 bg-white py-14">
        <div className="container-page">
          <div className="mb-7 flex items-end justify-between gap-4">
            <div>
              <p className="eyebrow">Featured</p>
              <h2 className="display mt-1.5 text-3xl font-semibold text-ink-900 sm:text-4xl">
                Pharmacist picks
              </h2>
            </div>
            <Link
              href="/products?sort=featured"
              className="hidden items-center gap-1 text-sm font-semibold text-brand-700 hover:underline sm:flex"
            >
              View all <ArrowRight className="size-4" />
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-4">
            {featuredData.slice(0, 4).map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
          {featuredData.length > 4 && (
            <div className="mt-3.5 hidden grid-cols-2 gap-3.5 sm:grid sm:grid-cols-3 lg:grid-cols-4">
              {featuredData.slice(4, 8).map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* PRESCRIPTION BAND */}
      <section className="container-page py-14">
        <div className="overflow-hidden rounded-2xl bg-brand-900 text-white">
          <div className="grid items-center gap-8 p-7 sm:p-10 lg:grid-cols-2">
            <div>
              <Badge variant="accent" className="mb-4 bg-accent-400/15 text-accent-200">
                Prescription care
              </Badge>
              <h2 className="display text-3xl font-semibold leading-tight sm:text-4xl">
                Have a prescription? We&apos;ll take it from here.
              </h2>
              <p className="mt-4 max-w-md text-sm leading-relaxed text-brand-100">
                Upload a photo or PDF. A licensed pharmacist reviews it privately,
                confirms your medicines and contacts you if anything is unclear.
                Prescription medicines are dispensed only after approval.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  href="/prescriptions/upload"
                  className={buttonVariants({ variant: "accent", size: "lg" })}
                >
                  <Upload className="size-5" /> Upload prescription
                </Link>
                <a
                  href={whatsappLink("Hello Getmo, I need help with a prescription.")}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={buttonVariants({
                    variant: "outline",
                    size: "lg",
                    className: "border-white/25 bg-transparent text-white hover:bg-white/10 hover:border-white/40",
                  })}
                >
                  <MessageCircle className="size-5" /> Ask a pharmacist
                </a>
              </div>
            </div>
            <div className="grid gap-3 sm:grid-cols-3 lg:gap-4">
              {[
                { icon: Upload, step: "01", title: "Upload", text: "Photo or PDF, stored privately." },
                { icon: Stethoscope, step: "02", title: "Review", text: "A pharmacist verifies your script." },
                { icon: Truck, step: "03", title: "Deliver", text: "Approve and we dispatch to you." },
              ].map((s) => (
                <div key={s.step} className="rounded-xl border border-white/10 bg-white/5 p-4">
                  <div className="flex items-center justify-between">
                    <s.icon className="size-5 text-accent-300" />
                    <span className="text-xs font-bold text-white/40">{s.step}</span>
                  </div>
                  <p className="mt-3 text-sm font-semibold">{s.title}</p>
                  <p className="mt-1 text-xs leading-relaxed text-brand-100">{s.text}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* BEST SELLERS + OFFERS */}
      <section className="border-y border-ink-100 bg-white py-14">
        <div className="container-page">
          <div className="mb-7 flex items-end justify-between gap-4">
            <div>
              <p className="eyebrow">Popular</p>
              <h2 className="display mt-1.5 text-3xl font-semibold text-ink-900 sm:text-4xl">
                Best sellers
              </h2>
            </div>
            <Link href="/products?sort=popular" className="hidden items-center gap-1 text-sm font-semibold text-brand-700 hover:underline sm:flex">
              Shop all <ArrowRight className="size-4" />
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-4">
            {bestData.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </div>
      </section>

      {/* OFFERS */}
      {offersData.length > 0 && (
        <section className="container-page py-14">
          <div className="mb-7 flex items-end justify-between gap-4">
            <div>
              <p className="eyebrow">Special offers</p>
              <h2 className="display mt-1.5 text-3xl font-semibold text-ink-900 sm:text-4xl">
                A little extra value
              </h2>
            </div>
            <Link href="/products?sort=discount" className="hidden items-center gap-1 text-sm font-semibold text-brand-700 hover:underline sm:flex">
              All offers <ArrowRight className="size-4" />
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3">
            {offersData.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      {/* WHY */}
      <section className="border-y border-ink-100 bg-white py-14">
        <div className="container-page">
          <div className="mx-auto mb-9 max-w-2xl text-center">
            <p className="eyebrow">Why Getmo Homecare</p>
            <h2 className="display mt-1.5 text-3xl font-semibold text-ink-900 sm:text-4xl">
              Clinical care meets everyday convenience
            </h2>
            <p className="mt-3 text-sm text-ink-500">
              We combine a trusted home-healthcare team with a modern online
              pharmacy so you can get the right products, safely.
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { icon: ShieldCheck, title: "Genuine products", text: "Sourced from trusted suppliers and stored correctly." },
              { icon: FileCheck2, title: "Prescription safety", text: "Every restricted medicine is pharmacist-verified." },
              { icon: Lock, title: "Private by design", text: "Prescriptions encrypted and never public." },
              { icon: Clock, title: "Reliable delivery", text: "Same-day dispatch in Nairobi, courier countrywide." },
            ].map((f) => (
              <div key={f.title} className="rounded-xl border border-ink-100 p-5">
                <span className="flex size-11 items-center justify-center rounded-full bg-accent-100 text-accent-800">
                  <f.icon className="size-5" />
                </span>
                <h3 className="mt-4 text-sm font-semibold text-ink-900">{f.title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-ink-500">{f.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* REVIEWS */}
      {reviews.length > 0 && (
        <section className="container-page py-14">
          <div className="mb-7 text-center">
            <p className="eyebrow">Customer feedback</p>
            <h2 className="display mt-1.5 text-3xl font-semibold text-ink-900 sm:text-4xl">
              Trusted by Kenyan households
            </h2>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            {reviews.map((r) => (
              <figure key={r.id} className="rounded-xl border border-ink-100 bg-white p-5 shadow-soft">
                <div className="flex items-center gap-0.5 text-amber-400">
                  {Array.from({ length: r.rating }).map((_, i) => (
                    <Star key={i} className="size-4 fill-current" />
                  ))}
                </div>
                {r.title && <p className="mt-3 text-sm font-semibold text-ink-900">{r.title}</p>}
                {r.body && <blockquote className="mt-1.5 text-sm leading-relaxed text-ink-600">“{r.body}”</blockquote>}
                <figcaption className="mt-4 text-xs text-ink-500">
                  {r.name} · <Link href={`/products/${r.product.slug}`} className="text-brand-700 hover:underline">{r.product.name}</Link>
                </figcaption>
              </figure>
            ))}
          </div>
        </section>
      )}

      {/* BLOG */}
      {posts.length > 0 && (
        <section className="border-y border-ink-100 bg-white py-14">
          <div className="container-page">
            <div className="mb-7 flex items-end justify-between gap-4">
              <div>
                <p className="eyebrow">Health hub</p>
                <h2 className="display mt-1.5 text-3xl font-semibold text-ink-900 sm:text-4xl">
                  Practical health reads
                </h2>
              </div>
              <Link href="/blog" className="hidden items-center gap-1 text-sm font-semibold text-brand-700 hover:underline sm:flex">
                All articles <ArrowRight className="size-4" />
              </Link>
            </div>
            <div className="grid gap-4 md:grid-cols-3">
              {posts.map((p) => (
                <Link
                  key={p.slug}
                  href={`/blog/${p.slug}`}
                  className="group overflow-hidden rounded-xl border border-ink-100 bg-white transition hover:shadow-soft"
                >
                  <div className="relative aspect-[16/9] overflow-hidden bg-cream-100">
                    {p.coverImage ? (
                      <Image src={p.coverImage} alt="" fill sizes="(max-width: 768px) 100vw, 33vw" className="object-cover transition group-hover:scale-105" />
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
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* SUPPORT CTA */}
      <section className="container-page py-14">
        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-2xl border border-ink-100 bg-white p-7">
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
              href={whatsappLink("Hello Getmo, I need help choosing a product.")}
              target="_blank"
              rel="noopener noreferrer"
              className={cn(buttonVariants({ variant: "dark" }), "mt-5")}
            >
              <MessageCircle className="size-4" /> Chat on WhatsApp
            </a>
          </div>
          <div className="rounded-2xl bg-accent-400 p-7 text-ink-950">
            <Sparkles className="size-6" />
            <h2 className="display mt-4 text-2xl font-semibold">
              Save on your first order
            </h2>
            <p className="mt-2 text-sm text-ink-950/70">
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
                "mt-5 bg-ink-950 hover:bg-ink-800",
              )}
            >
              Start shopping <ArrowRight className="size-4" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
