import { z } from "zod";
import { KENYA_COUNTIES } from "@/lib/site";

const kenyaPhone = z
  .string()
  .trim()
  .regex(/^(\+?254|0)(7|1)\d{8}$/, "Enter a valid Kenyan phone number");

export const registerSchema = z.object({
  name: z.string().trim().min(2, "Enter your full name").max(80),
  email: z.string().trim().toLowerCase().email("Enter a valid email"),
  phone: z.string().trim().optional().or(z.literal("")),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(72)
    .regex(/[A-Za-z]/, "Include at least one letter")
    .regex(/\d/, "Include at least one number"),
  consent: z.coerce.boolean().refine((v) => v === true, {
    message: "You must accept the privacy policy to create an account.",
  }),
});

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email("Enter a valid email"),
  password: z.string().min(1, "Enter your password"),
  next: z.string().optional(),
});

export const forgotPasswordSchema = z.object({
  email: z.string().trim().toLowerCase().email("Enter a valid email"),
});

export const resetPasswordSchema = z.object({
  token: z.string().min(10),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(72)
    .regex(/[A-Za-z]/, "Include at least one letter")
    .regex(/\d/, "Include at least one number"),
});

export const profileSchema = z.object({
  name: z.string().trim().min(2).max(80),
  phone: z.union([kenyaPhone, z.literal("")]).optional(),
});

export const passwordChangeSchema = z
  .object({
    currentPassword: z.string().min(1, "Enter your current password"),
    newPassword: z
      .string()
      .min(8, "Password must be at least 8 characters")
      .max(72)
      .regex(/[A-Za-z]/, "Include at least one letter")
      .regex(/\d/, "Include at least one number"),
    confirmPassword: z.string(),
  })
  .refine((v) => v.newPassword === v.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export const addressSchema = z.object({
  label: z.string().trim().min(1).max(30).default("Home"),
  recipient: z.string().trim().min(2).max(80),
  phone: kenyaPhone,
  county: z.enum(KENYA_COUNTIES),
  town: z.string().trim().min(2).max(80),
  address: z.string().trim().min(4).max(200),
  instructions: z.string().trim().max(300).optional().or(z.literal("")),
  isDefault: z.coerce.boolean().optional(),
});

export const checkoutSchema = z.object({
  customerName: z.string().trim().min(2, "Enter the recipient's name").max(80),
  email: z.string().trim().toLowerCase().email("Enter a valid email"),
  phone: kenyaPhone,
  county: z.enum(KENYA_COUNTIES),
  town: z.string().trim().min(2, "Enter your town or city").max(80),
  address: z.string().trim().min(4, "Enter a delivery address").max(200),
  deliveryInstructions: z.string().trim().max(300).optional().or(z.literal("")),
  paymentMethod: z.enum(["MPESA", "CARD", "CASH_ON_DELIVERY"]),
  couponCode: z.string().trim().max(30).optional().or(z.literal("")),
  mpesaPhone: z.string().trim().optional().or(z.literal("")),
  prescriptionId: z.string().uuid().optional().or(z.literal("")),
  consent: z.coerce.boolean().refine((v) => v === true, {
    message: "Please confirm the terms and privacy policy.",
  }),
});

export const prescriptionUploadSchema = z.object({
  customerName: z.string().trim().min(2, "Enter your full name").max(80),
  email: z.string().trim().toLowerCase().email("Enter a valid email"),
  phone: kenyaPhone,
  notes: z.string().trim().max(1000).optional().or(z.literal("")),
  productId: z.string().uuid().optional().or(z.literal("")),
  consent: z.coerce.boolean().refine((v) => v === true, {
    message: "Please confirm consent for pharmacist review.",
  }),
});

export const reviewSchema = z.object({
  productId: z.string().uuid(),
  name: z.string().trim().min(2).max(60),
  rating: z.coerce.number().int().min(1).max(5),
  title: z.string().trim().max(100).optional().or(z.literal("")),
  body: z.string().trim().max(1000).optional().or(z.literal("")),
});

// ----------------------------- ADMIN -----------------------------

const decimalString = z
  .union([z.string(), z.number()])
  .transform((v) => String(v).trim())
  .refine((v) => v !== "" && Number.isFinite(Number(v)) && Number(v) >= 0, {
    message: "Enter a valid non-negative amount",
  });

export const productSchema = z.object({
  name: z.string().trim().min(2).max(160),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9-]+$/, "Use lowercase letters, numbers and hyphens")
    .min(2)
    .max(160),
  sku: z.string().trim().min(2).max(60),
  shortDescription: z.string().trim().max(200).optional().or(z.literal("")),
  description: z.string().trim().min(10, "Add a description"),
  ingredients: z.string().trim().max(2000).optional().or(z.literal("")),
  usage: z.string().trim().max(2000).optional().or(z.literal("")),
  price: decimalString,
  compareAtPrice: decimalString.optional().or(z.literal("")),
  stockQuantity: z.coerce.number().int().min(0).max(1_000_000),
  lowStockThreshold: z.coerce.number().int().min(0).max(10_000),
  categoryId: z.string().uuid("Choose a category"),
  brandId: z.string().uuid().optional().or(z.literal("")),
  requiresPrescription: z.coerce.boolean().optional(),
  isActive: z.coerce.boolean().optional(),
  isFeatured: z.coerce.boolean().optional(),
  isBestSeller: z.coerce.boolean().optional(),
  seoTitle: z.string().trim().max(160).optional().or(z.literal("")),
  seoDescription: z.string().trim().max(320).optional().or(z.literal("")),
  imageUrls: z.string().trim().optional().or(z.literal("")),
});

export const categorySchema = z.object({
  name: z.string().trim().min(2).max(80),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9-]+$/, "Use lowercase letters, numbers and hyphens"),
  description: z.string().trim().max(500).optional().or(z.literal("")),
  image: z.string().trim().url("Enter a valid image URL").optional().or(z.literal("")),
  parentId: z.string().uuid().optional().or(z.literal("")),
  position: z.coerce.number().int().min(0).max(999).default(0),
  isActive: z.coerce.boolean().optional(),
});

export const brandSchema = z.object({
  name: z.string().trim().min(2).max(80),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9-]+$/, "Use lowercase letters, numbers and hyphens"),
  description: z.string().trim().max(500).optional().or(z.literal("")),
  logo: z.string().trim().url("Enter a valid URL").optional().or(z.literal("")),
  isActive: z.coerce.boolean().optional(),
});

export const couponSchema = z.object({
  code: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^[A-Z0-9-]{3,30}$/, "Use 3-30 letters, numbers or hyphens"),
  type: z.enum(["PERCENT", "FIXED"]),
  value: decimalString,
  minSubtotal: decimalString.optional().or(z.literal("")),
  maxUses: z.coerce.number().int().min(1).max(1_000_000).optional(),
  startsAt: z.string().optional().or(z.literal("")),
  expiresAt: z.string().optional().or(z.literal("")),
  isActive: z.coerce.boolean().optional(),
});

export const orderStatusSchema = z.object({
  orderId: z.string().uuid(),
  status: z.enum([
    "PENDING",
    "CONFIRMED",
    "PROCESSING",
    "READY_FOR_DISPATCH",
    "DISPATCHED",
    "DELIVERED",
    "CANCELLED",
    "RETURNED",
  ]),
  note: z.string().trim().max(500).optional().or(z.literal("")),
});

export const prescriptionReviewSchema = z.object({
  prescriptionId: z.string().uuid(),
  decision: z.enum([
    "UNDER_REVIEW",
    "ADDITIONAL_INFO_REQUIRED",
    "APPROVED",
    "REJECTED",
    "EXPIRED",
  ]),
  notes: z.string().trim().max(1000).optional().or(z.literal("")),
});

export const staffUserSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().toLowerCase().email(),
  phone: z.string().trim().optional().or(z.literal("")),
  password: z.string().min(8).max(72).optional().or(z.literal("")),
  role: z.enum([
    "SUPER_ADMIN",
    "ADMIN",
    "PHARMACIST",
    "ORDER_MANAGER",
    "INVENTORY_MANAGER",
  ]),
  isActive: z.coerce.boolean().optional(),
});

export const blogSchema = z.object({
  title: z.string().trim().min(4).max(200),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9-]+$/),
  excerpt: z.string().trim().min(10).max(300),
  content: z.string().trim().min(20),
  coverImage: z.string().trim().url().optional().or(z.literal("")),
  author: z.string().trim().min(2).max(80).default("Getmo Homecare"),
  isPublished: z.coerce.boolean().optional(),
  seoTitle: z.string().trim().max(160).optional().or(z.literal("")),
  seoDescription: z.string().trim().max(320).optional().or(z.literal("")),
});

export const settingsSchema = z.object({
  whatsapp: z.string().trim().optional().or(z.literal("")),
  supportPhone: z.string().trim().optional().or(z.literal("")),
  supportEmail: z.string().trim().email().optional().or(z.literal("")),
  announcement: z.string().trim().max(200).optional().or(z.literal("")),
  freeDeliveryThreshold: z.coerce.number().min(0).optional(),
  deliveryFee: z.coerce.number().min(0).optional(),
});

export type CheckoutInput = z.infer<typeof checkoutSchema>;
export type ProductInput = z.infer<typeof productSchema>;
