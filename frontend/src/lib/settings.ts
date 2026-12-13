import "server-only";
import { cache } from "react";
import { unstable_cache } from "next/cache";
import { prisma } from "@/lib/db";
import { siteConfig } from "@/lib/site";

export type StoreSettings = {
  announcement: string;
  whatsapp: string;
  supportPhone: string;
  supportEmail: string;
  deliveryFee: number;
  freeDeliveryThreshold: number;
};

const loadSettings = unstable_cache(async (): Promise<StoreSettings> => {
  try {
    const rows = await prisma.siteSetting.findMany();
    const map = new Map(rows.map((r) => [r.key, r.value]));
    const str = (key: string, fallback: string) => {
      const v = map.get(key);
      return typeof v === "string" && v ? v : fallback;
    };
    const num = (key: string, fallback: number) => {
      const v = map.get(key);
      return typeof v === "number" ? v : fallback;
    };
    return {
      announcement: str(
        "announcement",
        "Free delivery on orders over KSh 5,000 — same-day dispatch within Nairobi.",
      ),
      whatsapp: str("whatsapp", siteConfig.whatsapp),
      supportPhone: str("supportPhone", siteConfig.supportPhone),
      supportEmail: str("supportEmail", siteConfig.supportEmail),
      deliveryFee: num("deliveryFee", 300),
      freeDeliveryThreshold: num("freeDeliveryThreshold", 5000),
    };
  } catch {
    return {
      announcement:
        "Free delivery on orders over KSh 5,000 — same-day dispatch within Nairobi.",
      whatsapp: siteConfig.whatsapp,
      supportPhone: siteConfig.supportPhone,
      supportEmail: siteConfig.supportEmail,
      deliveryFee: 300,
      freeDeliveryThreshold: 5000,
    };
  }
}, ["site-settings"], { revalidate: 300, tags: ["site-settings"] });

export const getSettings = cache(loadSettings);
