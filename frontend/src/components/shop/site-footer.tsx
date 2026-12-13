import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import { Logo } from "@/components/shop/logo";
import { NewsletterForm } from "@/components/shop/newsletter-form";
import { getSettings } from "@/lib/settings";
import { getNavCategories } from "@/lib/nav";
import { siteConfig, whatsappLink } from "@/lib/site";
import { ShieldCheck } from "lucide-react";

const FacebookIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden {...props}>
    <path d="M13.5 21v-7h2.4l.4-2.9h-2.8V9.3c0-.8.2-1.4 1.5-1.4h1.4V5.3c-.3 0-1.1-.1-2.1-.1-2.1 0-3.5 1.3-3.5 3.6v2.3H8.4V14h2.4v7h2.7Z" />
  </svg>
);
const InstagramIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden {...props}>
    <rect x="4" y="4" width="16" height="16" rx="4.5" />
    <circle cx="12" cy="12" r="3.4" />
    <circle cx="16.7" cy="7.3" r="1" fill="currentColor" stroke="none" />
  </svg>
);
const LinkedinIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden {...props}>
    <path d="M6.6 8.4H3.9V20h2.7V8.4ZM5.2 4a1.6 1.6 0 1 0 0 3.2 1.6 1.6 0 0 0 0-3.2ZM20.1 13.6c0-3-1.6-4.4-3.8-4.4-1.7 0-2.5.9-2.9 1.6V8.4H10.7V20h2.7v-6.2c0-1.3.6-2.1 1.7-2.1 1 0 1.5.7 1.5 2.1V20h2.7v-6.4Z" />
  </svg>
);

export async function SiteFooter() {
  const [settings, allCategories] = await Promise.all([
    getSettings(),
    getNavCategories(),
  ]);
  const categories = allCategories.slice(0, 6);

  return (
    <footer className="relative mt-12 overflow-hidden bg-ink-950 pb-16 text-ink-200 sm:mt-20 lg:pb-0">
      <span className="organic-blob -left-24 top-0 size-80 bg-brand-700/30" />
      <span className="organic-blob -right-24 top-32 size-72 bg-accent-400/10" style={{ animationDelay: "-7s" }} />
      <div className="container-page relative z-10 grid grid-cols-2 gap-x-6 gap-y-10 py-12 sm:py-14 lg:grid-cols-5 lg:gap-10">
        <div className="col-span-2 lg:col-span-2">
          <div className="rounded-xl bg-white/5 p-4">
            <Logo variant="light" />
          </div>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-ink-300">
            Trusted medicines, wellness essentials and pharmacy services delivered
            across Kenya. Licensed pharmacist support, secure prescriptions and
            M-Pesa checkout.
          </p>
          <div className="mt-5 flex items-center gap-2 text-xs text-ink-400">
            <ShieldCheck className="size-4 text-accent-400" />
            Prescription medicines are dispensed only after pharmacist review.
          </div>
          <div className="mt-6 max-w-sm">
            <p className="mb-2 text-sm font-semibold text-white">
              Health &amp; wellness edit
            </p>
            <p className="mb-3 text-xs text-ink-400">
              Practical health information and offers. No spam.
            </p>
            <NewsletterForm />
          </div>
        </div>

        <div>
          <h3 className="mb-4 text-xs font-bold uppercase tracking-widest text-ink-400">
            Shop
          </h3>
          <ul className="space-y-2.5 text-sm">
            {categories.map((c) => (
              <li key={c.slug}>
                <Link href={`/categories/${c.slug}`} className="hover:text-white">
                  {c.name}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/products" className="font-medium text-accent-300 hover:text-white">
                All products
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="mb-4 text-xs font-bold uppercase tracking-widest text-ink-400">
            Support
          </h3>
          <ul className="space-y-2.5 text-sm">
            <li><Link href="/prescriptions/upload" className="hover:text-white">Upload prescription</Link></li>
            <li><Link href="/account/orders" className="hover:text-white">Track your order</Link></li>
            <li><Link href="/delivery" className="hover:text-white">Delivery information</Link></li>
            <li><Link href="/faq" className="hover:text-white">FAQs</Link></li>
            <li><Link href="/contact" className="hover:text-white">Contact us</Link></li>
            <li><Link href="/blog" className="hover:text-white">Health hub</Link></li>
          </ul>
        </div>

        <div className="col-span-2 lg:col-span-1">
          <h3 className="mb-4 text-xs font-bold uppercase tracking-widest text-ink-400">
            Get in touch
          </h3>
          <ul className="space-y-3 text-sm">
            <li className="flex items-start gap-2">
              <Phone className="mt-0.5 size-4 shrink-0 text-accent-400" />
              <a href={`tel:${settings.supportPhone}`} className="hover:text-white">
                {settings.supportPhone}
              </a>
            </li>
            <li className="flex items-start gap-2">
              <Mail className="mt-0.5 size-4 shrink-0 text-accent-400" />
              <a href={`mailto:${settings.supportEmail}`} className="break-all hover:text-white">
                {settings.supportEmail}
              </a>
            </li>
            <li className="flex items-start gap-2">
              <MapPin className="mt-0.5 size-4 shrink-0 text-accent-400" />
              <span>Nairobi, Kenya · Nationwide delivery</span>
            </li>
          </ul>
          <a
            href={whatsappLink("Hello Getmo Pharmacy, I would like some help with my order.")}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 inline-flex items-center gap-2 rounded-lg bg-white/10 px-3 py-2 text-sm font-medium text-white hover:bg-white/15"
          >
            WhatsApp support
          </a>
          <div className="mt-5 flex items-center gap-3">
            <a href={siteConfig.socials.facebook} target="_blank" rel="noopener noreferrer" aria-label="Facebook" className="rounded-md bg-white/5 p-2 hover:bg-white/10">
              <FacebookIcon className="size-4" />
            </a>
            <a href={siteConfig.socials.instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="rounded-md bg-white/5 p-2 hover:bg-white/10">
              <InstagramIcon className="size-4" />
            </a>
            <a href={siteConfig.socials.linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" className="rounded-md bg-white/5 p-2 hover:bg-white/10">
              <LinkedinIcon className="size-4" />
            </a>
          </div>
        </div>
      </div>

      <div className="relative z-10 border-t border-white/10">
        <div className="container-page flex flex-col gap-3 py-5 text-xs text-ink-400 md:flex-row md:items-center md:justify-between">
          <p>
            © {new Date().getFullYear()} {siteConfig.name}. All rights reserved.
          </p>
          <div className="flex flex-wrap gap-x-5 gap-y-2">
            <Link href="/privacy" className="hover:text-white">Privacy policy</Link>
            <Link href="/terms" className="hover:text-white">Terms &amp; conditions</Link>
            <Link href="/delivery" className="hover:text-white">Delivery &amp; returns</Link>
            <span>Prices in KES. M-Pesa accepted.</span>
          </div>
        </div>
      </div>
      <div className="relative z-10 border-t border-white/10 bg-ink-950/40">
        <div className="container-page py-3 text-[11px] leading-relaxed text-ink-500">
          Health information on this website is for general education and is not a
          substitute for professional medical advice. Prescription-only medicines
          require a valid prescription verified by a registered pharmacist. Getmo
          Pharmacy processes personal and health data in line with the Kenya Data
          Protection Act, 2019.
        </div>
      </div>
    </footer>
  );
}
