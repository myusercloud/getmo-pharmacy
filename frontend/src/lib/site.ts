const configuredName = process.env.NEXT_PUBLIC_SITE_NAME?.trim();

export const siteConfig = {
  name:
    !configuredName || /homecare/i.test(configuredName)
      ? "Getmo Pharmacy"
      : configuredName,
  description:
    "Getmo Pharmacy — genuine medicines, wellness essentials and pharmacy services delivered across Kenya. Upload prescriptions, order online, pay with M-Pesa.",
  url: process.env.NEXT_PUBLIC_APP_URL || "https://getmohomecare.com",
  supportPhone: process.env.NEXT_PUBLIC_SUPPORT_PHONE || "+254723015506",
  supportEmail:
    process.env.NEXT_PUBLIC_SUPPORT_EMAIL || "info@getmohomecareservices.co.ke",
  whatsapp: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "254723015506",
  address: {
    locality: "Nairobi",
    region: "Nairobi County",
    country: "KE",
  },
  socials: {
    facebook: "https://www.facebook.com",
    instagram: "https://www.instagram.com",
    linkedin: "https://www.linkedin.com",
  },
} as const;

export function whatsappLink(message: string) {
  return `https://wa.me/${siteConfig.whatsapp}?text=${encodeURIComponent(message)}`;
}

export const deliveryFee = Number(process.env.DELIVERY_FEE_KES || 300);
export const freeDeliveryThreshold = Number(
  process.env.FREE_DELIVERY_THRESHOLD_KES || 5000,
);

export const KENYA_COUNTIES = [
  "Baringo",
  "Bomet",
  "Bungoma",
  "Busia",
  "Elgeyo-Marakwet",
  "Embu",
  "Garissa",
  "Homa Bay",
  "Isiolo",
  "Kajiado",
  "Kakamega",
  "Kericho",
  "Kiambu",
  "Kilifi",
  "Kirinyaga",
  "Kisii",
  "Kisumu",
  "Kitui",
  "Kwale",
  "Laikipia",
  "Lamu",
  "Machakos",
  "Makueni",
  "Mandera",
  "Marsabit",
  "Meru",
  "Migori",
  "Mombasa",
  "Murang'a",
  "Nairobi",
  "Nakuru",
  "Nandi",
  "Narok",
  "Nyamira",
  "Nyandarua",
  "Nyeri",
  "Samburu",
  "Siaya",
  "Taita-Taveta",
  "Tana River",
  "Tharaka-Nithi",
  "Trans Nzoia",
  "Turkana",
  "Uasin Gishu",
  "Vihiga",
  "Wajir",
  "West Pokot",
] as const;
