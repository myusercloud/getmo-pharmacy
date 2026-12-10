/**
 * End-to-end smoke test using the system Chrome.
 * Run against a running server:  node scripts/e2e-smoke.mjs [baseUrl]
 *
 * Exercises: customer registration → product page → add to cart → cart →
 * checkout (cash on delivery) → order confirmation → admin login → order visible.
 */
import { chromium } from "playwright-core";

const baseURL = process.argv[2] || "http://localhost:3000";
const email = `e2e+${Date.now()}@example.test`;
const password = "E2eTest12345";

function log(step) {
  console.log(`• ${step}`);
}

const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || "/usr/bin/google-chrome",
  headless: true,
  args: ["--no-sandbox", "--disable-dev-shm-usage"],
});

try {
  const context = await browser.newContext();
  const page = await context.newPage();

  log("registering customer");
  await page.goto(`${baseURL}/register`, { waitUntil: "networkidle" });
  await page.fill("#name", "E2E Customer");
  await page.fill("#reg-email", email);
  await page.fill("#reg-phone", "0712345678");
  await page.fill("#reg-password", password);
  await page.check('input[name="consent"]');
  await page.waitForTimeout(600);
  await page.getByRole('button', { name: 'Create account' }).click();
  try {
    await page.waitForURL("**/account", { timeout: 30000 });
  } catch {
    const txt = await page.textContent("body");
    console.error("Register page after submit:", txt?.slice(0, 400));
    throw new Error("Registration did not redirect");
  }
  console.log("  ✓ registered and signed in");

  log("adding product to cart");
  await page.goto(`${baseURL}/products/paracetamol-500mg-tablets-20-pack`, {
    waitUntil: "domcontentloaded",
  });
  await page.waitForTimeout(3500);
  await page.locator('button:has-text("Add to cart")').first().click();
  await page.waitForFunction(
    () => {
      const el = document.querySelector('a[href="/cart"]');
      return !!el && /\d/.test(el.textContent || "");
    },
    null,
    { timeout: 30000 },
  );
  console.log("  ✓ cart updated");

  log("opening cart and checkout");
  await page.goto(`${baseURL}/cart`, { waitUntil: "networkidle" });
  await page.locator('a:has-text("Proceed to checkout")').first().click();
  await page.waitForURL("**/checkout", { timeout: 20000 });
  await page.waitForTimeout(2000);

  await page.fill("#town", "Westlands");
  await page.fill("#address", "E2E Test Tower, 3rd Floor");
  await page.check('input[name="paymentMethod"][value="CASH_ON_DELIVERY"]');
  await page.check('input[name="consent"]');
  await page.getByRole('button', { name: /Place order/ }).click();
  await page.waitForURL(/\/checkout\/success\//, { timeout: 30000 });
  const body = await page.textContent("body");
  const orderNumber = body?.match(/GH-\d{8}-[A-Z0-9]{5}/)?.[0];
  if (!orderNumber) throw new Error("Order number not found on confirmation page");
  console.log(`  ✓ order placed: ${orderNumber}`);

  log("signing in to admin and verifying order");
  const adminContext = await browser.newContext();
  const admin = await adminContext.newPage();
  await admin.goto(`${baseURL}/login`, { waitUntil: "networkidle" });
  await admin.fill("#email", "superadmin@getmohomecare.local");
  await admin.fill("#password", "Admin@12345");
  await admin.getByRole('button', { name: 'Sign in' }).click();
  await admin.waitForURL("**/admin", { timeout: 30000 });
  await admin.goto(`${baseURL}/admin/orders`, { waitUntil: "networkidle" });
  await admin.waitForSelector(`text=${orderNumber}`, { timeout: 20000 });
  console.log("  ✓ order visible in admin");

  console.log(`\nE2E PASSED — ${email} — ${orderNumber}`);
} catch (err) {
  console.error("\nE2E FAILED:", err);
  process.exitCode = 1;
} finally {
  await browser.close();
}
