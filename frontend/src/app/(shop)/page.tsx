import Link from "next/link";
import Image from "next/image";
import { unstable_cache } from "next/cache";
import { Prisma } from "@prisma/client";
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  Check,
  Clock,
  PackageCheck,
  Pill,
  ShieldCheck,
  Syringe,
  Truck,
  Upload,
} from "lucide-react";
import { prisma } from "@/lib/db";
import { buttonVariants } from "@/components/ui/button";
import type { ProductCardData } from "@/components/shop/product-card";
import { FeaturedTabs } from "@/components/shop/featured-tabs";
import { HeroSlideshow } from "@/components/shop/hero-slideshow";
import { NewsletterForm } from "@/components/shop/newsletter-form";
import { cn } from "@/lib/utils";

const productInclude = {
  images: { orderBy: { position: "asc" as const }, take: 1 },
  category: { select: { name: true } },
  brand: { select: { name: true } },
};

type HomeProduct = Prisma.ProductGetPayload<{ include: typeof productInclude }>;

const HERO_SLIDES = [
  {
    src: "https://images.unsplash.com/photo-1631815589968-fdb09a223b1e?auto=format&fit=crop&w=2000&q=80",
    alt: "Pharmacist checking a customer's blood pressure",
    position: "object-center",
  },
  {
    src: "https://images.unsplash.com/photo-1576602976047-174e57a47881?auto=format&fit=crop&w=2000&q=80",
    alt: "Bright, modern pharmacy interior",
    position: "object-center",
  },
  {
    src: "https://images.unsplash.com/photo-1587854692152-cbe660dbde88?auto=format&fit=crop&w=2000&q=80",
    alt: "Prescription medicines and pills",
    position: "object-center",
  },
  {
    src: "https://images.unsplash.com/photo-1580281658626-ee379f3cce93?auto=format&fit=crop&w=2000&q=80",
    alt: "Pharmacist holding a box of medicine",
    position: "object-[center_20%]",
  },
];
const WELCOME_IMAGE =
  "https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&w=1200&q=80";

const FALLBACK_IMAGES: Record<string, string> = {
  "personal-care":
    "https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=1000&q=80",
  "baby-mother-care":
    "https://images.unsplash.com/photo-1511895426328-dc8714191300?auto=format&fit=crop&w=1000&q=80",
  "prescription-medicines":
    "https://images.unsplash.com/photo-1585435557343-3b092031a831?auto=format&fit=crop&w=1200&q=80",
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
    const [categories, bestSellers, offers, newest] = await Promise.all([
      prisma.category.findMany({
        where: { isActive: true },
        orderBy: { position: "asc" },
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
    ]);

    return {
      categories,
      bestSellers: bestSellers.map(toCard),
      offers: offers.map(toCard),
      newest: newest.map(toCard),
    };
  },
  ["home-data"],
  { revalidate: 60, tags: ["home"] },
);

const DEFAULT_CATEGORY = { id: "all", name: "All products", slug: "" };

const MARQUEE = [
  "Genuine medicines",
  "Licensed pharmacists",
  "M-Pesa checkout",
  "Nationwide delivery",
  "Private prescriptions",
  "Same-day dispatch",
];

const PROGRAMMES = [
  {
    icon: Pill,
    title: "Medication Therapy Management",
    text: "One-on-one reviews with a pharmacist to help you get the best results from your medicines.",
  },
  {
    icon: Syringe,
    title: "Travel Vaccines",
    text: "Stay protected wherever you go. Talk to us about the right vaccines for your destination.",
  },
  {
    icon: PackageCheck,
    title: "Multi-Dose Pill Packing",
    text: "Clearly labelled, pre-packed doses organised by our team so you never miss a medicine.",
  },
];

function ArrowButton({
  href,
  children,
  tone = "solid",
  className,
}: {
  href: string;
  children: React.ReactNode;
  tone?: "solid" | "ghost";
  className?: string;
}) {
  return (
    <Link
      href={href}
      className={cn(
        buttonVariants({ size: "lg" }),
        "group/btn rounded-full px-7",
        tone === "solid"
          ? "bg-accent-400 text-brand-950 shadow-lg shadow-brand-950/20 hover:bg-accent-300"
          : "border border-white/25 bg-white/5 text-white backdrop-blur hover:border-white/45 hover:bg-white/10",
        className,
      )}
    >
      {children}
    </Link>
  );
}

export default async function HomePage() {
  const { categories, bestSellers, offers, newest } = await loadHomeData();

  const bySlug = new Map(categories.map((c) => [c.slug, c]));
  const services = [
    {
      slug: "personal-care",
      label: "Personal",
      title: "Everyday essentials, delivered.",
      copy: "Skin, hair and daily personal care picked by our pharmacy team.",
    },
    {
      slug: "baby-mother-care",
      label: "Family health",
      title: "Care for the whole household.",
      copy: "Trusted everyday health cover for you and the people you love.",
    },
    {
      slug: "prescription-medicines",
      label: "Medications",
      title: "Verified by licensed pharmacists.",
      copy: "Prescription medicines dispensed only after a private pharmacist review.",
    },
  ].map((s) => {
    const category = bySlug.get(s.slug);
    return {
      ...s,
      href: category ? `/categories/${category.slug}` : "/products",
      image: category?.image || FALLBACK_IMAGES[s.slug],
    };
  });

  const [first, second, third] = services;
  const chips = categories.length ? categories : [DEFAULT_CATEGORY];

  return (
    <>
      {/* HERO */}
      <section className="relative isolate overflow-hidden bg-brand-950">
        <HeroSlideshow slides={HERO_SLIDES} interval={7000} />
        <div className="pointer-events-none absolute inset-0 bg-brand-950/65 sm:bg-transparent sm:bg-gradient-to-r sm:from-brand-950/90 sm:via-brand-950/55 sm:to-brand-900/25" />
        <span className="pointer-events-none absolute -right-24 top-0 size-[28rem] rounded-full bg-accent-400/20 blur-3xl" />

        <div className="container-page relative flex min-h-[72vh] items-center py-12 sm:min-h-[78vh] sm:py-20">
          <div className="max-w-2xl rounded-none border-0 bg-transparent p-0 sm:rounded-[1.75rem] sm:border sm:border-white/15 sm:bg-brand-900/40 sm:p-10 sm:shadow-2xl sm:shadow-brand-950/30 sm:backdrop-blur-md">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.28em] text-white/80">
              <span className="size-1.5 rounded-full bg-accent-300" />
              Licensed Nairobi pharmacy
            </span>

            <h1 className="mt-5 text-[2.35rem] font-semibold leading-[0.98] tracking-[-0.035em] text-white sm:mt-6 sm:text-6xl lg:text-7xl">
              Your area{" "}
              <span className="text-accent-300">neighbourhood</span> pharmacy.
            </h1>

            <p className="mt-4 max-w-md text-sm leading-relaxed text-white/80 sm:mt-6 sm:text-lg">
              Your certified source of pharmaceutical services and products —
              prescribed, verified and delivered across Kenya.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3 sm:mt-8">
              <ArrowButton href="/products">
                Shop the pharmacy <ArrowRight className="size-4" />
              </ArrowButton>
              <ArrowButton href="/prescriptions/upload" tone="ghost">
                <Upload className="size-4" /> Upload prescription
              </ArrowButton>
            </div>

            <div className="mt-7 flex flex-wrap gap-x-6 gap-y-2 text-[11px] font-medium text-white/65 sm:mt-9">
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="size-3.5 text-accent-300" /> Genuine medicines
              </span>
              <span className="flex items-center gap-1.5">
                <Truck className="size-3.5 text-accent-300" /> Nationwide delivery
              </span>
              <span className="flex items-center gap-1.5">
                <Clock className="size-3.5 text-accent-300" /> Same-day dispatch
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* MARQUEE */}
      <div className="overflow-hidden border-y border-brand-900/10 bg-brand-950 text-white/70">
        <div className="marquee-track flex w-max items-center gap-10 py-3.5 pr-10">
          {[...MARQUEE, ...MARQUEE].map((item, i) => (
            <span
              key={`${item}-${i}`}
              className="flex items-center gap-10 whitespace-nowrap text-[11px] font-semibold uppercase tracking-[0.3em]"
            >
              {item}
              <span className="size-1 rounded-full bg-accent-400" />
            </span>
          ))}
        </div>
      </div>

      {/* OUR SERVICE */}
      <section className="container-page py-14 sm:py-24">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-brand-700">
            Our service
          </p>
          <h2 className="mt-4 text-3xl font-semibold tracking-[-0.03em] text-brand-950 sm:text-5xl">
            Good health is essential to all.
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-ink-500 sm:text-base">
            From everyday essentials to prescription-only medicines, our
            pharmacists guide every step of your care.
          </p>
        </div>

        <div className="mt-8 grid gap-4 sm:mt-12 lg:grid-cols-12">
          <div className="grid gap-4 lg:col-span-7">
            <Link
              href={first.href}
              className="group grid overflow-hidden rounded-[1.5rem] border border-brand-900/10 bg-white sm:grid-cols-[1.05fr_0.95fr]"
            >
              <div className="flex flex-col justify-between gap-6 p-6 sm:p-7">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-brand-600">
                    {first.label}
                  </p>
                  <h3 className="mt-3 text-xl font-semibold tracking-tight text-brand-950">
                    {first.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink-500">
                    {first.copy}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-800">
                  Contact us
                  <ArrowUpRight className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </span>
              </div>
              <div className="relative min-h-[13rem] overflow-hidden bg-brand-100">
                <Image
                  src={first.image}
                  alt={first.title}
                  fill
                  sizes="(max-width: 1024px) 100vw, 30vw"
                  className="object-cover transition duration-700 group-hover:scale-105"
                />
              </div>
            </Link>

            <Link
              href={second.href}
              className="group grid overflow-hidden rounded-[1.5rem] border border-brand-900/10 bg-white sm:grid-cols-[0.95fr_1.05fr]"
            >
              <div className="relative order-1 min-h-[13rem] overflow-hidden bg-brand-100 sm:order-none">
                <Image
                  src={second.image}
                  alt={second.title}
                  fill
                  sizes="(max-width: 1024px) 100vw, 30vw"
                  className="object-cover transition duration-700 group-hover:scale-105"
                />
              </div>
              <div className="flex flex-col justify-between gap-6 p-6 sm:p-7">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-brand-600">
                    {second.label}
                  </p>
                  <h3 className="mt-3 text-xl font-semibold tracking-tight text-brand-950">
                    {second.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink-500">
                    {second.copy}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-800">
                  Contact us
                  <ArrowUpRight className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </span>
              </div>
            </Link>
          </div>

          <div className="lg:col-span-5">
            <Link
              href={third.href}
              className="group relative flex h-full min-h-[28rem] flex-col justify-end overflow-hidden rounded-[1.5rem] border border-brand-900/10 bg-brand-950"
            >
              <Image
                src={third.image}
                alt={third.title}
                fill
                sizes="(max-width: 1024px) 100vw, 40vw"
                className="object-cover transition duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-brand-950/90 via-brand-950/35 to-brand-950/10" />
              <div className="relative m-4 rounded-2xl border border-white/15 bg-brand-900/45 p-5 backdrop-blur-md sm:m-5">
                <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-accent-200">
                  {third.label}
                </p>
                <h3 className="mt-2 text-xl font-semibold tracking-tight text-white">
                  {third.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-white/75">
                  {third.copy}
                </p>
                <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-white">
                  Contact us
                  <ArrowUpRight className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </span>
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* WELCOME */}
      <section className="relative overflow-hidden bg-brand-900 py-14 text-white sm:py-24">
        <span
          aria-hidden
          className="pointer-events-none absolute -right-4 top-1/2 hidden -translate-y-1/2 text-[20rem] font-bold leading-none text-white/[0.04] lg:block"
        >
          03
        </span>
        <span className="pointer-events-none absolute -left-32 top-0 size-96 rounded-full bg-accent-400/10 blur-3xl" />

        <div className="container-page relative grid items-center gap-12 lg:grid-cols-[1.05fr_0.95fr]">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-accent-300">
              Welcome
            </p>
            <h2 className="mt-4 max-w-xl text-3xl font-semibold leading-tight tracking-[-0.03em] sm:text-5xl">
              Welcome to{" "}
              <span className="text-accent-300">Getmo Pharmacy</span>.
            </h2>
            <p className="mt-6 max-w-lg text-sm leading-relaxed text-white/70 sm:text-base">
              We have been providing pharmacy services to residents of Nairobi
              with a commitment to quality care for years. As a full-service
              pharmacy, we focus on the needs of the individual patient — making
              every service, from prescriptions to nationwide delivery,
              convenient and accessible. Our pharmacists are knowledgeable and
              available whenever you need them.
            </p>
            <Link
              href="/about"
              className="group mt-7 inline-flex items-center gap-2 text-sm font-semibold text-white"
            >
              Read more
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
            </Link>

            <dl className="mt-10 grid max-w-md grid-cols-3 gap-4 border-t border-white/15 pt-6">
              {[
                { value: "100%", label: "Genuine products" },
                { value: "1–2 days", label: "Countrywide delivery" },
                { value: "5k+", label: "Happy customers" },
              ].map((stat) => (
                <div key={stat.label}>
                  <dt className="text-xl font-semibold text-white sm:text-2xl">
                    {stat.value}
                  </dt>
                  <dd className="mt-1 text-[11px] leading-tight text-white/55">
                    {stat.label}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="relative mx-auto w-full max-w-md">
            <div className="relative aspect-[4/4.6] overflow-hidden rounded-[1.75rem] border border-white/15">
              <Image
                src={WELCOME_IMAGE}
                alt="A Getmo Pharmacy pharmacist ready to help"
                fill
                sizes="(max-width: 1024px) 90vw, 40vw"
                className="object-cover object-[center_18%]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-brand-950/40 via-transparent to-transparent" />
            </div>
            <div className="absolute -bottom-5 -left-3 flex items-center gap-3 rounded-2xl border border-white/15 bg-brand-950/80 p-3.5 backdrop-blur sm:-left-5">
              <span className="flex size-10 items-center justify-center rounded-full bg-accent-400/15 text-accent-300">
                <BadgeCheck className="size-5" />
              </span>
              <div>
                <p className="text-xs font-semibold text-white">
                  Pharmacist-led care
                </p>
                <p className="text-[10px] text-white/60">
                  Licensed professionals
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* PROGRAMMES */}
      <section className="container-page py-14 sm:py-24">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-brand-700">
            Care programmes
          </p>
          <h2 className="mt-4 text-3xl font-semibold tracking-[-0.03em] text-brand-950 sm:text-5xl">
            Working for your better health.
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-ink-500 sm:text-base">
            Take care of your health on time with practical, pharmacist-led
            programmes.
          </p>
        </div>

        <div className="mt-8 grid gap-4 sm:mt-12 md:grid-cols-3">
          {PROGRAMMES.map((programme, index) => (
            <div
              key={programme.title}
              className="group flex flex-col rounded-[1.5rem] border border-brand-900/10 bg-white p-6 transition duration-300 hover:-translate-y-1 hover:border-brand-300 hover:shadow-lift"
            >
              <div className="flex items-center justify-between">
                <span className="flex size-11 items-center justify-center rounded-full bg-brand-50 text-brand-700">
                  <programme.icon className="size-5" />
                </span>
                <span className="text-xs font-semibold tracking-widest text-brand-300">
                  0{index + 1}
                </span>
              </div>
              <h3 className="mt-5 text-lg font-semibold tracking-tight text-brand-950">
                {programme.title}
              </h3>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-ink-500">
                {programme.text}
              </p>
              <Link
                href="/contact"
                className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-brand-800"
              >
                Contact us
                <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-1" />
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* SHOP */}
      <section className="border-y border-brand-900/10 bg-white py-14 sm:py-24">
        <div className="container-page">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-brand-700">
                Shop by category
              </p>
              <h2 className="mt-3 text-3xl font-semibold tracking-[-0.03em] text-brand-950 sm:text-4xl">
                Everything for everyday health.
              </h2>
            </div>
            <Link
              href="/products"
              className="learn-more hidden items-center gap-1.5 text-sm font-semibold text-brand-700 hover:underline sm:flex"
            >
              All products <ArrowRight className="arrow size-4" />
            </Link>
          </div>

          <div className="no-scrollbar mt-6 flex gap-2 overflow-x-auto pb-1 sm:mt-8 sm:flex-wrap sm:overflow-visible sm:pb-0">
            {chips.map((category) => (
              <Link
                key={category.id}
                href={`/categories/${category.slug}`}
                className="shrink-0 whitespace-nowrap rounded-full border border-brand-900/10 bg-brand-50 px-4 py-2 text-xs font-semibold text-brand-800 transition hover:border-brand-800 hover:bg-brand-800 hover:text-white"
              >
                {category.name}
              </Link>
            ))}
          </div>

          <div className="mt-10 sm:mt-12">
            <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-brand-700">
              Featured products
            </p>
            <div className="mt-5">
              <FeaturedTabs
                popular={bestSellers}
                newArrivals={newest}
                offers={offers}
              />
            </div>
          </div>
        </div>
      </section>

      {/* NEWSLETTER */}
      <section className="container-page py-12 sm:py-20">
        <div className="overflow-hidden rounded-[1.75rem] border border-brand-900/10 bg-brand-50">
          <div className="grid gap-7 p-6 sm:gap-8 sm:p-10 lg:grid-cols-2 lg:items-center">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-brand-700">
                Newsletter
              </p>
              <h2 className="mt-3 max-w-md text-2xl font-semibold tracking-[-0.02em] text-brand-950 sm:text-3xl">
                Subscribe for seasonal promotions, health news and savings.
              </h2>
              <p className="mt-3 max-w-md text-sm leading-relaxed text-ink-500">
                Practical health information and offers from our pharmacy team.
                No spam — unsubscribe anytime.
              </p>
            </div>
            <div className="lg:justify-self-end lg:w-full lg:max-w-md">
              <NewsletterForm tone="light" ctaLabel="Subscribe" />
              <p className="mt-3 flex items-center gap-1.5 text-[11px] text-ink-500">
                <Check className="size-3.5 text-brand-600" /> Join thousands of
                healthy households
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
