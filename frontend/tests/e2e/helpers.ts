import path from "path";
import { expect, type Page } from "@playwright/test";

export const DEMO = {
  superAdmin: {
    email: "superadmin@getmohomecare.local",
    password: "Admin@12345",
  },
  pharmacist: {
    email: "pharmacist@getmohomecare.local",
    password: "Pharmacy@12345",
  },
  customer: {
    email: "customer@example.com",
    password: "Customer@12345",
  },
} as const;

export const FIXTURE_IMAGE = path.join(process.cwd(), "public", "brand", "getmo-mark.png");

export function uniqueEmail(prefix = "e2e") {
  return `${prefix}+${Date.now()}-${Math.random().toString(36).slice(2, 7)}@example.test`;
}

/** Navigate and wait for the page to settle (SSR + hydration/network idle). */
export async function open(page: Page, route: string) {
  await page.goto(route, { waitUntil: "domcontentloaded" });
  await page.waitForLoadState("networkidle").catch(() => undefined);
  // Small buffer for React hydration on slower/cold deployments.
  await page.waitForTimeout(600);
}

export async function login(page: Page, email: string, password: string) {
  await open(page, "/login");
  await page.locator("#email").fill(email);
  await page.locator("#password").fill(password);
  await page.waitForTimeout(700);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).not.toHaveURL(/\/login/, { timeout: 30_000 });
}

export async function registerCustomer(
  page: Page,
  email: string,
  password = "E2eTest12345",
) {
  await open(page, "/register");
  await page.locator("#name").fill("E2E Customer");
  await page.locator("#reg-email").fill(email);
  await page.locator("#reg-phone").fill("0712345678");
  await page.locator("#reg-password").fill(password);
  await page.locator('input[name="consent"]').check();
  await page.waitForTimeout(700);
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(page).toHaveURL(/\/account/, { timeout: 30_000 });
}

export async function addToCart(
  page: Page,
  slug = "paracetamol-500mg-tablets-20-pack",
) {
  await open(page, `/products/${slug}`);
  await page.waitForTimeout(2500);
  await page.locator('button:has-text("Add to cart")').first().click();
  await page.waitForFunction(
    () => {
      const el = document.querySelector('a[href="/cart"]');
      return !!el && /\d/.test(el.textContent || "");
    },
    undefined,
    { timeout: 30_000 },
  );
}

export async function goToCheckout(page: Page) {
  await open(page, "/cart");
  await page.getByRole("link", { name: /Proceed to checkout/i }).click();
  await page.waitForURL("**/checkout", { timeout: 30_000 });
  await page.waitForTimeout(1500);
}

export async function fillCheckoutAddress(page: Page) {
  await page.locator("#town").fill("Westlands");
  await page.locator("#address").fill("E2E Test Tower, 3rd Floor");
}
