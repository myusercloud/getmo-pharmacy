import { describe, it, expect } from "vitest";
import { formatKES, toMoney, roundMoney, clampQty } from "@/lib/money";
import { roleCan, permissionsForRole, PERMISSIONS, ROLE_LABELS } from "@/lib/rbac";
import { normalizeKenyanPhone, mpesaTimestamp } from "@/lib/mpesa";
import { registerSchema, checkoutSchema, productSchema } from "@/lib/validations";

describe("money", () => {
  it("formats KES with thousands and two decimals", () => {
    expect(formatKES(1250)).toContain("1,250.00");
    expect(formatKES("99.5")).toContain("99.50");
  });
  it("rounds to 2dp and normalises", () => {
    expect(toMoney(10.005)).toBe("10.01");
    expect(toMoney("12.345")).toBe("12.35");
    expect(roundMoney(10.005)).toBe(10.01);
  });
  it("clamps quantities to sane bounds", () => {
    expect(clampQty(0)).toBe(1);
    expect(clampQty(999)).toBe(20);
    expect(clampQty(-3)).toBe(1);
  });
});

describe("rbac", () => {
  it("gives super admin every permission", () => {
    const all = Object.keys(PERMISSIONS);
    expect(permissionsForRole("SUPER_ADMIN").sort()).toEqual(all.sort());
  });
  it("gives pharmacists near-full access but not staff management", () => {
    expect(roleCan("PHARMACIST", "prescriptions:review")).toBe(true);
    expect(roleCan("PHARMACIST", "products:write")).toBe(true);
    expect(roleCan("PHARMACIST", "inventory:write")).toBe(true);
    expect(roleCan("PHARMACIST", "settings:manage")).toBe(true);
    expect(roleCan("PHARMACIST", "users:manage")).toBe(false);
  });
  it("gives customers no staff permissions", () => {
    expect(permissionsForRole("CUSTOMER")).toHaveLength(0);
    expect(roleCan("CUSTOMER", "orders:read")).toBe(false);
  });
  it("exposes exactly three roles", () => {
    expect(Object.keys(ROLE_LABELS).sort()).toEqual([
      "CUSTOMER",
      "PHARMACIST",
      "SUPER_ADMIN",
    ]);
  });
});

describe("mpesa phone normalisation", () => {
  it.each([
    ["0712345678", "254712345678"],
    ["0112345678", "254112345678"],
    ["+254712345678", "254712345678"],
    ["254712345678", "254712345678"],
    ["712345678", "254712345678"],
  ])("normalises %s to %s", (input, expected) => {
    expect(normalizeKenyanPhone(input)).toBe(expected);
  });
  it("rejects invalid numbers", () => {
    expect(normalizeKenyanPhone("12345")).toBeNull();
    expect(normalizeKenyanPhone("+15551234567")).toBeNull();
  });
  it("produces a 14 digit timestamp", () => {
    expect(mpesaTimestamp(new Date("2026-01-02T03:04:05Z"))).toMatch(/^\d{14}$/);
  });
});

describe("validation schemas", () => {
  it("requires a strong-ish password and consent on register", () => {
    const base = { name: "Test User", email: "a@b.com", password: "password1", consent: true };
    expect(registerSchema.safeParse(base).success).toBe(true);
    expect(registerSchema.safeParse({ ...base, password: "short" }).success).toBe(false);
    expect(registerSchema.safeParse({ ...base, password: "abcdefgh" }).success).toBe(false);
    expect(registerSchema.safeParse({ ...base, consent: false }).success).toBe(false);
  });
  it("rejects invalid checkout county and phone", () => {
    const good = {
      customerName: "Test User",
      email: "a@b.com",
      phone: "0712345678",
      county: "Nairobi",
      town: "Westlands",
      address: "123 Test Street",
      paymentMethod: "MPESA" as const,
      consent: true,
    };
    expect(checkoutSchema.safeParse(good).success).toBe(true);
    expect(checkoutSchema.safeParse({ ...good, county: "Atlantis" }).success).toBe(false);
    expect(checkoutSchema.safeParse({ ...good, phone: "123" }).success).toBe(false);
  });
  it("rejects negative product prices", () => {
    const p = {
      name: "Test product",
      slug: "test-product",
      sku: "SKU-1",
      description: "A sufficiently long description",
      price: "-5",
      stockQuantity: 1,
      lowStockThreshold: 2,
      categoryId: "00000000-0000-0000-0000-000000000000",
    };
    expect(productSchema.safeParse(p).success).toBe(false);
  });
});
