import { PrismaClient, type Role } from "@prisma/client";
import bcrypt from "bcryptjs";
import { createHash } from "crypto";
import { PERMISSIONS, permissionsForRole } from "../src/lib/rbac";

const prisma = new PrismaClient();

const IMG = (id: string) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=900&q=80`;

const IMAGES = {
  pills: "photo-1584308666744-24d5c474f2ae",
  pills2: "photo-1587854692152-cbe660dbde88",
  pills3: "photo-1471864190281-a93a3070b6de",
  bottle: "photo-1585435557343-3b092031a831",
  vitamins: "photo-1607619056574-7b8d3ee536b2",
  skincare: "photo-1550572017-edd951b55104",
  skincare2: "photo-1556228720-195a672e8a03",
  skincare3: "photo-1571781926291-c477ebfd024b",
  baby: "photo-1515377905703-c4788e51af15",
  baby2: "photo-1505576399279-565b52d4ac71",
  equipment: "photo-1584362917165-526a968579e8",
  equipment2: "photo-1584982751601-97dcc096659c",
  firstaid: "photo-1603398938378-e54eab446dde",
  thermometer: "photo-1609840114035-3c981b782dfe",
  hygiene: "photo-1583947215259-38e31be8751f",
  soap: "photo-1583324113626-70df0f4deaab",
  doctor: "photo-1559757148-5c350d0d3c56",
  beauty: "photo-1611930022073-b7a4ba5fcccd",
};

const categories = [
  {
    name: "Prescription Medicines",
    slug: "prescription-medicines",
    description:
      "Medicines dispensed only against a valid prescription verified by our licensed pharmacists.",
    icon: "pill",
    image: IMG(IMAGES.pills3),
    position: 1,
  },
  {
    name: "Over-the-Counter Medicines",
    slug: "over-the-counter",
    description:
      "Everyday medicines for pain, colds, allergies and minor ailments — no prescription required.",
    icon: "heart-pulse",
    image: IMG(IMAGES.pills),
    position: 2,
  },
  {
    name: "Vitamins & Supplements",
    slug: "vitamins-supplements",
    description:
      "Daily vitamins, minerals and supplements to support everyday wellbeing.",
    icon: "sparkles",
    image: IMG(IMAGES.vitamins),
    position: 3,
  },
  {
    name: "Personal Care",
    slug: "personal-care",
    description: "Bath, oral and personal hygiene essentials for the whole family.",
    icon: "shower-head",
    image: IMG(IMAGES.hygiene),
    position: 4,
  },
  {
    name: "Skincare & Beauty",
    slug: "skincare-beauty",
    description: "Dermatologist-inspired cleansers, moisturisers and sun protection.",
    icon: "flower-2",
    image: IMG(IMAGES.skincare2),
    position: 5,
  },
  {
    name: "Baby & Mother Care",
    slug: "baby-mother-care",
    description: "Gentle, trusted care for mothers, newborns and growing children.",
    icon: "baby",
    image: IMG(IMAGES.baby),
    position: 6,
  },
  {
    name: "Medical Equipment",
    slug: "medical-equipment",
    description: "Home monitoring devices and mobility equipment from trusted brands.",
    icon: "stethoscope",
    image: IMG(IMAGES.equipment),
    position: 7,
  },
  {
    name: "First Aid",
    slug: "first-aid",
    description: "Wound care, dressings and kits to keep your household prepared.",
    icon: "cross",
    image: IMG(IMAGES.firstaid),
    position: 8,
  },
  {
    name: "Wellness",
    slug: "wellness",
    description: "Sleep, stress and lifestyle products for a balanced life.",
    icon: "leaf",
    image: IMG(IMAGES.vitamins),
    position: 9,
  },
  {
    name: "Health Essentials",
    slug: "health-essentials",
    description: "Everyday health essentials, from thermometers to sanitisers.",
    icon: "shield-plus",
    image: IMG(IMAGES.thermometer),
    position: 10,
  },
];

const brands = [
  { name: "Getmo Care", slug: "getmo-care", description: "Getmo's own home-care range." },
  { name: "Panadol", slug: "panadol" },
  { name: "Dettol", slug: "dettol" },
  { name: "Cetaphil", slug: "cetaphil" },
  { name: "Johnson's", slug: "johnsons" },
  { name: "Omron", slug: "omron" },
  { name: "Betadine", slug: "betadine" },
  { name: "Nature's Own", slug: "natures-own" },
];

type SeedProduct = {
  name: string;
  cat: string;
  brand: string;
  sku: string;
  price: number;
  compareAtPrice?: number;
  stock: number;
  rx?: boolean;
  featured?: boolean;
  best?: boolean;
  shortDescription: string;
  description: string;
  ingredients?: string;
  usage?: string;
  images: string[];
};

const products: SeedProduct[] = [
  {
    name: "Paracetamol 500mg Tablets (20 Pack)",
    cat: "over-the-counter",
    brand: "Panadol",
    sku: "OTC-PARA-500-20",
    price: 250,
    compareAtPrice: 300,
    stock: 180,
    featured: true,
    best: true,
    shortDescription: "Everyday relief for pain and fever.",
    description:
      "Paracetamol 500mg tablets for the relief of mild to moderate pain and fever. Always read the label and use as directed by a healthcare professional.",
    ingredients: "Each tablet contains Paracetamol 500mg.",
    usage: "Use only as directed on the pack or by your pharmacist. Do not exceed the stated dose.",
    images: [IMG(IMAGES.pills), IMG(IMAGES.pills2)],
  },
  {
    name: "Vitamin C 1000mg Effervescent (20 Tablets)",
    cat: "vitamins-supplements",
    brand: "Nature's Own",
    sku: "VIT-C-1000-20",
    price: 850,
    stock: 120,
    featured: true,
    best: true,
    shortDescription: "High-strength vitamin C for daily immune support.",
    description:
      "Effervescent vitamin C tablets to support daily nutritional intake. Suitable for adults as part of a balanced diet.",
    ingredients: "Ascorbic acid 1000mg per tablet.",
    usage: "Dissolve one tablet in a glass of water as directed on the pack.",
    images: [IMG(IMAGES.vitamins), IMG(IMAGES.bottle)],
  },
  {
    name: "Digital Blood Pressure Monitor",
    cat: "medical-equipment",
    brand: "Omron",
    sku: "EQ-BPM-001",
    price: 6500,
    compareAtPrice: 7999,
    stock: 24,
    featured: true,
    best: true,
    shortDescription: "Clinically validated upper-arm blood pressure monitor.",
    description:
      "An upper-arm digital blood pressure monitor with an easy-to-read display and memory function for home monitoring. A practical tool to share readings with your clinician.",
    usage: "Follow the instruction manual for correct cuff placement and measurement.",
    images: [IMG(IMAGES.equipment), IMG(IMAGES.equipment2)],
  },
  {
    name: "Dettol Antiseptic Liquid 500ml",
    cat: "personal-care",
    brand: "Dettol",
    sku: "PC-DET-500",
    price: 420,
    stock: 200,
    best: true,
    shortDescription: "Trusted antiseptic for personal and household hygiene.",
    description:
      "A household antiseptic liquid for general hygiene and surface cleaning. Always dilute according to the label instructions.",
    usage: "Dilute as instructed on the label before use.",
    images: [IMG(IMAGES.hygiene), IMG(IMAGES.soap)],
  },
  {
    name: "Cetaphil Gentle Skin Cleanser 250ml",
    cat: "skincare-beauty",
    brand: "Cetaphil",
    sku: "SK-CET-250",
    price: 1450,
    compareAtPrice: 1650,
    stock: 60,
    featured: true,
    shortDescription: "Soap-free cleanser for sensitive skin.",
    description:
      "A gentle, soap-free cleanser formulated for dry and sensitive skin. Dermatologically tested.",
    usage: "Apply to damp skin, massage gently and rinse. Use as part of your daily routine.",
    images: [IMG(IMAGES.skincare), IMG(IMAGES.skincare2)],
  },
  {
    name: "Johnson's Baby Shampoo 300ml",
    cat: "baby-mother-care",
    brand: "Johnson's",
    sku: "BB-JNJ-300",
    price: 650,
    stock: 90,
    best: true,
    shortDescription: "Gentle no-more-tears baby shampoo.",
    description:
      "A mild baby shampoo designed for delicate scalps and hair. Gentle enough for daily use.",
    usage: "Wet hair, lather gently, then rinse thoroughly. Avoid contact with eyes.",
    images: [IMG(IMAGES.baby), IMG(IMAGES.baby2)],
  },
  {
    name: "Betadine Antiseptic Solution 100ml",
    cat: "first-aid",
    brand: "Betadine",
    sku: "FA-BET-100",
    price: 780,
    stock: 70,
    shortDescription: "Povidone-iodine antiseptic for minor wound care.",
    description:
      "Antiseptic solution for the treatment of minor cuts and grazes. For external use only.",
    ingredients: "Povidone-iodine 10% w/v.",
    usage: "Apply to the affected area as directed. Do not use if you are allergic to iodine.",
    images: [IMG(IMAGES.firstaid), IMG(IMAGES.thermometer)],
  },
  {
    name: "Digital Thermometer",
    cat: "health-essentials",
    brand: "Getmo Care",
    sku: "HE-THERM-001",
    price: 950,
    stock: 110,
    featured: true,
    shortDescription: "Fast, accurate digital body thermometer.",
    description:
      "A compact digital thermometer with a quick-read display for measuring body temperature at home.",
    usage: "Read and follow the instruction manual before use.",
    images: [IMG(IMAGES.thermometer), IMG(IMAGES.equipment2)],
  },
  {
    name: "Amoxicillin 500mg Capsules (21 Pack)",
    cat: "prescription-medicines",
    brand: "Getmo Care",
    sku: "RX-AMOX-500-21",
    price: 950,
    stock: 45,
    rx: true,
    shortDescription: "Prescription-only antibiotic.",
    description:
      "Amoxicillin is a prescription-only antibiotic. It is dispensed only after our licensed pharmacist verifies a valid prescription from a registered practitioner. Upload your prescription to begin the review.",
    usage:
      "Complete the full course exactly as prescribed by your doctor. Never self-medicate with antibiotics.",
    images: [IMG(IMAGES.pills3), IMG(IMAGES.pills2)],
  },
  {
    name: "Metformin 500mg Tablets (30 Pack)",
    cat: "prescription-medicines",
    brand: "Getmo Care",
    sku: "RX-METF-500-30",
    price: 480,
    stock: 55,
    rx: true,
    shortDescription: "Prescription-only medicine for type 2 diabetes.",
    description:
      "Metformin is a prescription-only medicine used in the management of type 2 diabetes. Dispensed only after pharmacist verification of a valid prescription.",
    usage: "Take strictly as prescribed by your clinician.",
    images: [IMG(IMAGES.pills2), IMG(IMAGES.pills)],
  },
  {
    name: "Salbutamol Inhaler 100mcg",
    cat: "prescription-medicines",
    brand: "Getmo Care",
    sku: "RX-SALB-100",
    price: 1250,
    compareAtPrice: 1400,
    stock: 30,
    rx: true,
    featured: true,
    shortDescription: "Prescription-only reliever inhaler.",
    description:
      "A prescription-only bronchodilator inhaler. Dispensed only after pharmacist verification of a valid prescription.",
    usage: "Use exactly as prescribed and demonstrated by your clinician.",
    images: [IMG(IMAGES.bottle), IMG(IMAGES.pills3)],
  },
  {
    name: "Multivitamin Complex (60 Tablets)",
    cat: "vitamins-supplements",
    brand: "Nature's Own",
    sku: "VIT-MULTI-60",
    price: 1150,
    stock: 140,
    featured: true,
    shortDescription: "Balanced daily multivitamin for adults.",
    description:
      "A balanced multivitamin and mineral formula to supplement daily nutritional needs as part of a varied diet.",
    usage: "Take as directed on the pack. Food supplements are not a substitute for a varied diet.",
    images: [IMG(IMAGES.vitamins), IMG(IMAGES.pills2)],
  },
  {
    name: "Omega-3 Fish Oil 1000mg (60 Capsules)",
    cat: "vitamins-supplements",
    brand: "Nature's Own",
    sku: "VIT-OMEGA-60",
    price: 1650,
    stock: 85,
    shortDescription: "Omega-3 supplement for everyday wellness.",
    description:
      "Fish oil capsules providing omega-3 fatty acids to support general wellbeing as part of a balanced diet.",
    ingredients: "Fish oil concentrate 1000mg.",
    usage: "Take with food as directed on the label.",
    images: [IMG(IMAGES.pills3), IMG(IMAGES.vitamins)],
  },
  {
    name: "Hydrating Facial Moisturiser 100ml",
    cat: "skincare-beauty",
    brand: "Cetaphil",
    sku: "SK-MOIST-100",
    price: 1850,
    stock: 50,
    featured: true,
    shortDescription: "Lightweight daily moisturiser for dry skin.",
    description:
      "A lightweight, non-greasy moisturiser for daily hydration of dry and sensitive skin.",
    usage: "Apply to clean skin morning and evening.",
    images: [IMG(IMAGES.skincare2), IMG(IMAGES.beauty)],
  },
  {
    name: "Sunscreen SPF 50+ 50ml",
    cat: "skincare-beauty",
    brand: "Cetaphil",
    sku: "SK-SPF50-50",
    price: 2100,
    compareAtPrice: 2400,
    stock: 65,
    best: true,
    shortDescription: "Broad-spectrum SPF 50+ face protection.",
    description:
      "A broad-spectrum sunscreen with SPF 50+ to help protect skin from UVA and UVB exposure.",
    usage: "Apply generously 15 minutes before sun exposure and reapply as needed.",
    images: [IMG(IMAGES.beauty), IMG(IMAGES.skincare3)],
  },
  {
    name: "Baby Nappy Rash Cream 100g",
    cat: "baby-mother-care",
    brand: "Johnson's",
    sku: "BB-RASH-100",
    price: 720,
    stock: 75,
    shortDescription: "Protective barrier cream for delicate skin.",
    description:
      "A gentle barrier cream formulated to protect against nappy rash and soothe irritated skin.",
    usage: "Apply to clean, dry skin at each nappy change.",
    images: [IMG(IMAGES.baby2), IMG(IMAGES.baby)],
  },
  {
    name: "Baby Gentle Lotion 200ml",
    cat: "baby-mother-care",
    brand: "Johnson's",
    sku: "BB-LOTION-200",
    price: 590,
    stock: 88,
    shortDescription: "Softening everyday baby lotion.",
    description:
      "A gentle moisturising lotion for babies' delicate skin, suitable for daily use.",
    usage: "Apply after bath to keep skin soft and moisturised.",
    images: [IMG(IMAGES.baby), IMG(IMAGES.skincare3)],
  },
  {
    name: "Pulse Oximeter",
    cat: "medical-equipment",
    brand: "Getmo Care",
    sku: "EQ-OXI-001",
    price: 2800,
    stock: 40,
    featured: true,
    shortDescription: "Fingertip oxygen saturation monitor.",
    description:
      "A compact fingertip pulse oximeter that displays blood oxygen saturation and pulse rate for home monitoring.",
    usage: "Follow the instruction manual for correct finger placement.",
    images: [IMG(IMAGES.equipment2), IMG(IMAGES.equipment)],
  },
  {
    name: "First Aid Kit — Home 45 Pieces",
    cat: "first-aid",
    brand: "Getmo Care",
    sku: "FA-KIT-45",
    price: 2250,
    compareAtPrice: 2600,
    stock: 35,
    best: true,
    shortDescription: "Essential home first-aid kit in a compact case.",
    description:
      "A compact first-aid kit containing dressings, plasters, sterile wipes and basic wound care essentials for the home.",
    usage: "Check contents regularly and replace used items.",
    images: [IMG(IMAGES.firstaid), IMG(IMAGES.equipment)],
  },
  {
    name: "Sterile Gauze Pads (10 Pack)",
    cat: "first-aid",
    brand: "Getmo Care",
    sku: "FA-GAUZE-10",
    price: 220,
    stock: 240,
    shortDescription: "Sterile gauze pads for wound dressing.",
    description:
      "Individually wrapped sterile gauze pads suitable for dressing minor wounds.",
    usage: "Use a fresh pad for each dressing change.",
    images: [IMG(IMAGES.firstaid)],
  },
  {
    name: "Hand Sanitiser Gel 500ml",
    cat: "personal-care",
    brand: "Dettol",
    sku: "PC-SAN-500",
    price: 480,
    stock: 160,
    best: true,
    shortDescription: "70% alcohol hand hygiene gel.",
    description:
      "An alcohol-based hand sanitiser gel for convenient hand hygiene when soap and water are unavailable.",
    usage: "Apply a small amount and rub hands until dry. Flammable — keep away from flame.",
    images: [IMG(IMAGES.hygiene), IMG(IMAGES.soap)],
  },
  {
    name: "Antibacterial Bath Soap (4 Pack)",
    cat: "personal-care",
    brand: "Dettol",
    sku: "PC-SOAP-4",
    price: 380,
    stock: 130,
    shortDescription: "Everyday antibacterial bathing soap.",
    description:
      "A four-pack of antibacterial bathing soap for daily personal hygiene.",
    usage: "Lather and rinse thoroughly. For external use only.",
    images: [IMG(IMAGES.soap), IMG(IMAGES.hygiene)],
  },
  {
    name: "Omega Sleep Support (30 Capsules)",
    cat: "wellness",
    brand: "Nature's Own",
    sku: "WL-SLEEP-30",
    price: 1350,
    stock: 55,
    shortDescription: "Night-time wellness supplement.",
    description:
      "A night-time food supplement formulated to support a healthy sleep routine as part of a balanced lifestyle.",
    usage: "Take as directed on the label. Consult a pharmacist if pregnant or on medication.",
    images: [IMG(IMAGES.vitamins), IMG(IMAGES.bottle)],
  },
  {
    name: "Magnesium & Zinc Tablets (60)",
    cat: "wellness",
    brand: "Nature's Own",
    sku: "WL-MAGZ-60",
    price: 980,
    stock: 72,
    shortDescription: "Mineral supplement for everyday wellness.",
    description:
      "A magnesium and zinc food supplement to support normal muscle and immune function as part of a balanced diet.",
    usage: "Take as directed on the pack.",
    images: [IMG(IMAGES.pills3), IMG(IMAGES.vitamins)],
  },
  {
    name: "Oral Rehydration Salts (10 Sachets)",
    cat: "over-the-counter",
    brand: "Getmo Care",
    sku: "OTC-ORS-10",
    price: 350,
    stock: 150,
    shortDescription: "Rehydration support for fluid loss.",
    description:
      "Oral rehydration salts to help replace fluids and electrolytes lost through diarrhoea or vomiting.",
    usage: "Dissolve one sachet in the stated volume of clean water and use as directed.",
    images: [IMG(IMAGES.pills2), IMG(IMAGES.bottle)],
  },
  {
    name: "Antihistamine 10mg Tablets (10 Pack)",
    cat: "over-the-counter",
    brand: "Getmo Care",
    sku: "OTC-AH-10",
    price: 280,
    stock: 140,
    shortDescription: "Relief for hay fever and allergic symptoms.",
    description:
      "Antihistamine tablets for the relief of allergic symptoms such as sneezing and itchy eyes. Always read the label.",
    ingredients: "Loratadine 10mg per tablet.",
    usage: "Use as directed on the pack. May cause drowsiness in some people.",
    images: [IMG(IMAGES.pills), IMG(IMAGES.pills3)],
  },
  {
    name: "Cough Syrup — Honey & Lemon 200ml",
    cat: "over-the-counter",
    brand: "Getmo Care",
    sku: "OTC-COUGH-200",
    price: 460,
    stock: 95,
    shortDescription: "Soothing syrup for cough relief.",
    description:
      "A honey and lemon cough syrup to soothe the throat and relieve coughs associated with colds.",
    usage: "Use as directed on the pack. Not suitable for children under the age stated on the label.",
    images: [IMG(IMAGES.bottle), IMG(IMAGES.pills2)],
  },
  {
    name: "Facial Cleansing Wipes (25 Pack)",
    cat: "skincare-beauty",
    brand: "Cetaphil",
    sku: "SK-WIPE-25",
    price: 690,
    stock: 100,
    shortDescription: "Gentle cleansing wipes for on-the-go use.",
    description:
      "Soft facial cleansing wipes for gentle removal of makeup and impurities.",
    usage: "Reseal after use. For external use only.",
    images: [IMG(IMAGES.skincare3), IMG(IMAGES.skincare)],
  },
  {
    name: "Nebuliser Machine — Home",
    cat: "medical-equipment",
    brand: "Omron",
    sku: "EQ-NEB-001",
    price: 8900,
    stock: 12,
    shortDescription: "Compact compressor nebuliser for home use.",
    description:
      "A home compressor nebuliser for delivering prescribed medication as an aerosol. Use only with medicines and instructions provided by your clinician.",
    usage: "Follow the user manual and your clinician's instructions.",
    images: [IMG(IMAGES.equipment), IMG(IMAGES.doctor)],
  },
  {
    name: "Saline Nasal Spray 30ml",
    cat: "over-the-counter",
    brand: "Getmo Care",
    sku: "OTC-SALINE-30",
    price: 390,
    stock: 120,
    shortDescription: "Gentle saline spray for nasal congestion.",
    description:
      "A preservative-free saline nasal spray to help cleanse and moisturise nasal passages.",
    usage: "Use as directed on the pack. For external use only.",
    images: [IMG(IMAGES.bottle), IMG(IMAGES.pills)],
  },
  {
    name: "Pregnancy Support Multivitamin (30)",
    cat: "baby-mother-care",
    brand: "Nature's Own",
    sku: "MC-PREG-30",
    price: 1750,
    stock: 48,
    shortDescription: "Nutritional support for expectant mothers.",
    description:
      "A multivitamin and mineral supplement formulated to support the nutritional needs of expectant mothers. Consult your clinician before use.",
    usage: "Take as directed on the pack under the guidance of your healthcare provider.",
    images: [IMG(IMAGES.baby), IMG(IMAGES.vitamins)],
  },
  {
    name: "Compression Support Stockings (Pair)",
    cat: "wellness",
    brand: "Getmo Care",
    sku: "WL-STOCK-001",
    price: 1450,
    stock: 44,
    shortDescription: "Graduated support stockings for daily wear.",
    description:
      "Compression support stockings for comfort and leg support during long periods of standing or travel.",
    usage: "Choose the correct size and follow the fitting instructions.",
    images: [IMG(IMAGES.equipment2), IMG(IMAGES.equipment)],
  },
  {
    name: "Hot & Cold Gel Pack",
    cat: "health-essentials",
    brand: "Getmo Care",
    sku: "HE-GEL-001",
    price: 550,
    stock: 90,
    shortDescription: "Reusable gel pack for heat or cold therapy.",
    description:
      "A reusable gel pack for warm or cold compresses to soothe everyday aches.",
    usage: "Wrap in a towel before applying to skin. Follow usage instructions.",
    images: [IMG(IMAGES.firstaid), IMG(IMAGES.equipment2)],
  },
];

const blogPosts = [
  {
    slug: "how-to-upload-a-prescription-online-kenya",
    title: "How to Upload a Prescription Online in Kenya",
    excerpt:
      "A simple walkthrough of submitting a prescription to Getmo Homecare, what our pharmacists check, and how long verification takes.",
    coverImage: IMG(IMAGES.pills),
    content:
      "## Why prescriptions are reviewed\nEvery prescription-only medicine must be verified by a licensed pharmacist before it is dispensed. This protects you from incorrect medicines, unsafe combinations and counterfeit products.\n\n## Step 1 — Prepare a clear image\nTake a well-lit photo of the full prescription, including the date, prescriber's details and medicine names. PDFs exported from a clinic portal also work.\n\n## Step 2 — Upload securely\nUse the prescription upload page, add your contact details and consent. Your document is stored privately and can only be opened by authorised pharmacy staff.\n\n## Step 3 — Pharmacist review\nA pharmacist reviews your document, confirms the medicines and contacts you if anything is unclear. Once approved, you can order the prescribed items.\n\n## Privacy matters\nYour prescription is health data. We never publish it, and access is restricted to authorised personnel under the Kenya Data Protection Act, 2019.",
  },
  {
    slug: "building-a-home-first-aid-kit",
    title: "Building a Practical Home First-Aid Kit",
    excerpt:
      "What a sensible household first-aid kit should include, how to store it, and when to replace supplies.",
    coverImage: IMG(IMAGES.firstaid),
    content:
      "## Start with the essentials\nA good home kit covers cleaning, dressing and protecting minor wounds. Include sterile gauze, adhesive plasters, antiseptic solution, gloves and a digital thermometer.\n\n## Store it correctly\nKeep your kit in a cool, dry place that children cannot reach. Check expiry dates twice a year and replace anything that has been opened and used.\n\n## Know your limits\nA first-aid kit is not a substitute for medical care. For deep wounds, breathing difficulty or severe allergic reactions, seek urgent professional help.",
  },
  {
    slug: "understanding-generic-vs-branded-medicines",
    title: "Generic vs Branded Medicines: What's the Difference?",
    excerpt:
      "Both can be safe and effective. Here is what the label, the active ingredient and the price actually tell you.",
    coverImage: IMG(IMAGES.pills2),
    content:
      "## The active ingredient is what matters\nGeneric and branded medicines contain the same active ingredient and must meet the same quality standards. Brand names communicate a manufacturer; the generic name tells you the active ingredient.\n\n## Why prices differ\nBranded products may cost more due to research, marketing and brand reputation. Generics can offer the same clinical effect at a lower price.\n\n## Ask your pharmacist\nIf you are unsure, your pharmacist can help you understand your options and whether a switch is appropriate for you. Never change a prescription medicine without professional advice.",
  },
];

function hashToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}
void hashToken;

async function main() {
  if (
    process.env.NODE_ENV === "production" &&
    process.env.ALLOW_DEMO_SEED !== "true"
  ) {
    throw new Error(
      "Refusing to seed demo data in production. Set ALLOW_DEMO_SEED=true only for a controlled demo environment.",
    );
  }

  console.log("Seeding Getmo Homecare…");

  // Permissions catalogue
  const permissionRecords = await Promise.all(
    Object.entries(PERMISSIONS).map(([key, description]) =>
      prisma.permission.upsert({
        where: { key },
        update: { description },
        create: { key, description },
      }),
    ),
  );
  const permissionByKey = new Map(permissionRecords.map((p) => [p.key, p.id]));

  const staffRoles: Role[] = ["SUPER_ADMIN", "PHARMACIST"];
  for (const role of staffRoles) {
    for (const perm of permissionsForRole(role)) {
      const permissionId = permissionByKey.get(perm);
      if (!permissionId) continue;
      await prisma.rolePermission.upsert({
        where: { role_permissionId: { role, permissionId } },
        update: {},
        create: { role, permissionId },
      });
    }
  }

  const passwordHashes = {
    superAdmin: await bcrypt.hash("Admin@12345", 12),
    pharmacist: await bcrypt.hash("Pharmacy@12345", 12),
    customer: await bcrypt.hash("Customer@12345", 12),
  };

  const staffUsers = [
    {
      name: "Getmo Super Admin",
      email: "superadmin@getmohomecare.local",
      phone: "0723015506",
      role: "SUPER_ADMIN" as Role,
      passwordHash: passwordHashes.superAdmin,
    },
    {
      name: "Dr. Amara Pharmacist",
      email: "pharmacist@getmohomecare.local",
      phone: "0723015507",
      role: "PHARMACIST" as Role,
      passwordHash: passwordHashes.pharmacist,
    },
  ];

  // Remove the old demo staff accounts (role consolidation to three roles).
  await prisma.user.deleteMany({
    where: {
      email: {
        in: ["orders@getmohomecare.local", "inventory@getmohomecare.local"],
      },
    },
  });

  const admin = await prisma.user.upsert({
    where: { email: staffUsers[0].email },
    update: { role: "SUPER_ADMIN", passwordHash: staffUsers[0].passwordHash },
    create: { ...staffUsers[0], emailVerified: true },
  });

  for (const u of staffUsers.slice(1)) {
    await prisma.user.upsert({
      where: { email: u.email },
      update: { role: u.role, passwordHash: u.passwordHash },
      create: { ...u, emailVerified: true },
    });
  }

  const customer = await prisma.user.upsert({
    where: { email: "customer@example.com" },
    update: {},
    create: {
      name: "Demo Customer",
      email: "customer@example.com",
      phone: "0712345678",
      passwordHash: passwordHashes.customer,
      role: "CUSTOMER",
      emailVerified: true,
    },
  });

  const categoryBySlug = new Map<
    string,
    { id: string }
  >();
  for (const c of categories) {
    const rec = await prisma.category.upsert({
      where: { slug: c.slug },
      update: { name: c.name, description: c.description, image: c.image, position: c.position },
      create: {
        name: c.name,
        slug: c.slug,
        description: c.description,
        icon: c.icon,
        image: c.image,
        position: c.position,
      },
    });
    categoryBySlug.set(c.slug, rec);
  }

  const brandBySlug = new Map<string, { id: string }>();
  for (const b of brands) {
    const rec = await prisma.brand.upsert({
      where: { slug: b.slug },
      update: { name: b.name },
      create: { name: b.name, slug: b.slug, description: b.description },
    });
    brandBySlug.set(b.slug, rec);
  }

  const productBySku = new Map<
    string,
    { id: string; price: number; name: string; sku: string }
  >();
  for (const p of products) {
    const categoryId = categoryBySlug.get(p.cat)?.id;
    if (!categoryId) throw new Error(`Unknown category ${p.cat}`);
    const brandId = brandBySlug.get(p.brand)?.id;
    const slug = p.name
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, "")
      .trim()
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-");

    const rec = await prisma.product.upsert({
      where: { sku: p.sku },
      update: {
        name: p.name,
        price: p.price,
        compareAtPrice: p.compareAtPrice ?? null,
        stockQuantity: p.stock,
        isFeatured: !!p.featured,
        isBestSeller: !!p.best,
        requiresPrescription: !!p.rx,
        categoryId,
        brandId: brandId ?? null,
      },
      create: {
        name: p.name,
        slug,
        sku: p.sku,
        shortDescription: p.shortDescription,
        description: p.description,
        ingredients: p.ingredients,
        usage: p.usage,
        price: p.price,
        compareAtPrice: p.compareAtPrice ?? null,
        stockQuantity: p.stock,
        requiresPrescription: !!p.rx,
        isFeatured: !!p.featured,
        isBestSeller: !!p.best,
        categoryId,
        brandId: brandId ?? null,
        seoTitle: `${p.name} — Buy Online Kenya`,
        seoDescription: p.shortDescription,
        images: {
          create: p.images.map((img, i) => ({
            url: img,
            alt: `${p.name} product image ${i + 1}`,
            position: i,
          })),
        },
      },
    });
    productBySku.set(p.sku, {
      id: rec.id,
      price: Number(rec.price),
      name: rec.name,
      sku: rec.sku,
    });
  }

  // Coupons
  const coupon = await prisma.coupon.upsert({
    where: { code: "WELCOME10" },
    update: {},
    create: {
      code: "WELCOME10",
      type: "PERCENT",
      value: 10,
      minSubtotal: 1000,
      maxUses: 500,
      isActive: true,
      expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 120),
    },
  });
  await prisma.coupon.upsert({
    where: { code: "FREESHIP" },
    update: {},
    create: {
      code: "FREESHIP",
      type: "FIXED",
      value: 300,
      minSubtotal: 2000,
      maxUses: 1000,
      isActive: true,
      expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 120),
    },
  });

  // Blog
  for (const post of blogPosts) {
    await prisma.blogPost.upsert({
      where: { slug: post.slug },
      update: { title: post.title, coverImage: post.coverImage },
      create: {
        ...post,
        isPublished: true,
        publishedAt: new Date(),
        seoTitle: post.title,
        seoDescription: post.excerpt,
      },
    });
  }

  // Site settings
  const settings: Record<string, unknown> = {
    announcement:
      "Free delivery on orders over KSh 5,000 — same-day dispatch within Nairobi.",
    whatsapp: "254723015506",
    supportPhone: "+254723015506",
    supportEmail: "info@getmohomecareservices.co.ke",
    deliveryFee: 300,
    freeDeliveryThreshold: 5000,
  };
  for (const [key, value] of Object.entries(settings)) {
    await prisma.siteSetting.upsert({
      where: { key },
      update: { value: value as object },
      create: { key, value: value as object },
    });
  }

  // Approved demo reviews (clearly demo content).
  const demoReviews = [
    {
      sku: "EQ-BPM-001",
      rating: 5,
      title: "Easy to use at home",
      body: "Clear instructions and the readings match what my clinic recorded. (Demo review data.)",
    },
    {
      sku: "VIT-C-1000-20",
      rating: 5,
      title: "Arrived the same day",
      body: "Ordered in the morning and received it the same day in Nairobi. (Demo review data.)",
    },
    {
      sku: "OTC-PARA-500-20",
      rating: 4,
      title: "Simple M-Pesa checkout",
      body: "The M-Pesa prompt came through immediately and delivery was smooth. (Demo review data.)",
    },
  ];
  for (const review of demoReviews) {
    const reviewProduct = productBySku.get(review.sku);
    if (!reviewProduct) continue;
    const existing = await prisma.review.findFirst({
      where: { productId: reviewProduct.id, name: "Demo Customer" },
    });
    if (!existing) {
      await prisma.review.create({
        data: {
          productId: reviewProduct.id,
          name: "Demo Customer",
          rating: review.rating,
          title: review.title,
          body: review.body,
          isApproved: true,
          userId: customer.id,
        },
      });
    }
  }

  // Seed a few realistic orders so the admin dashboard is populated.
  const seededOrderSku = "OTC-PARA-500-20";
  const existingOrders = await prisma.order.count();
  if (existingOrders === 0) {
    const para = productBySku.get(seededOrderSku)!;
    const vitC = productBySku.get("VIT-C-1000-20")!;
    const orders = [
      {
        status: "DELIVERED" as const,
        paymentStatus: "PAID" as const,
        items: [
          { p: para, qty: 2 },
          { p: vitC, qty: 1 },
        ],
        daysAgo: 6,
      },
      {
        status: "PROCESSING" as const,
        paymentStatus: "PAID" as const,
        items: [{ p: para, qty: 1 }],
        daysAgo: 1,
      },
      {
        status: "PENDING" as const,
        paymentStatus: "PENDING" as const,
        items: [{ p: vitC, qty: 3 }],
        daysAgo: 0,
      },
    ];
    let counter = 0;
    for (const o of orders) {
      counter += 1;
      const subtotal = o.items.reduce((s, i) => s + i.p.price * i.qty, 0);
      const deliveryFee = subtotal >= 5000 ? 0 : 300;
      const total = subtotal + deliveryFee;
      const createdAt = new Date(Date.now() - o.daysAgo * 86400000);
      await prisma.order.create({
        data: {
          orderNumber: `GH-SEED-${String(counter).padStart(4, "0")}`,
          userId: customer.id,
          email: customer.email,
          customerName: customer.name,
          phone: customer.phone || "0712345678",
          county: "Nairobi",
          town: "Westlands",
          address: "Demo address, Westlands",
          subtotal,
          deliveryFee,
          total,
          status: o.status,
          paymentStatus: o.paymentStatus,
          paymentMethod: "MPESA",
          createdAt,
          items: {
            create: o.items.map((i) => ({
              productId: i.p.id,
              productName: i.p.name,
              sku: i.p.sku,
              unitPrice: i.p.price,
              quantity: i.qty,
              lineTotal: i.p.price * i.qty,
            })),
          },
          statusHistory: {
            create: [
              {
                toStatus: "PENDING",
                note: "Order placed (demo seed).",
                createdAt,
              },
              ...(o.status !== "PENDING"
                ? [
                    {
                      fromStatus: "PENDING" as const,
                      toStatus: o.status,
                      note: "Status advanced (demo seed).",
                      createdAt: new Date(createdAt.getTime() + 3600000),
                    },
                  ]
                : []),
            ],
          },
          payments:
            o.paymentStatus === "PAID"
              ? {
                  create: {
                    provider: "MPESA",
                    method: "MPESA",
                    amount: total,
                    status: "SUCCESSFUL",
                    reference: `SEED-PAY-${counter}`,
                    phone: customer.phone || "0712345678",
                    createdAt,
                  },
                }
              : {
                  create: {
                    provider: "MPESA",
                    method: "MPESA",
                    amount: total,
                    status: "INITIATED",
                    phone: customer.phone || "0712345678",
                    createdAt,
                  },
                },
          delivery: {
            create: {
              method: "standard",
              fee: deliveryFee,
              county: "Nairobi",
              status: o.status === "DELIVERED" ? "DELIVERED" : "PENDING",
            },
          },
        },
      });
    }
  }

  await prisma.auditLog.create({
    data: {
      actorId: admin.id,
      action: "SEED",
      entity: "System",
      metadata: { note: "Database seeded with demo catalogue and accounts." },
    },
  });

  console.log("\nSeed complete.");
  console.log("Demo accounts (development/staging only):");
  console.log("  SUPER_ADMIN  superadmin@getmohomecare.local  /  Admin@12345");
  console.log("  PHARMACIST   pharmacist@getmohomecare.local  /  Pharmacy@12345");
  console.log("  CUSTOMER     customer@example.com            /  Customer@12345");
  console.log(`Coupon: ${coupon.code}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
