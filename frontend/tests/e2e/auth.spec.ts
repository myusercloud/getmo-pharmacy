import { expect, test } from "@playwright/test";
import { DEMO, login, open } from "./helpers";

test.describe("authentication & role access", () => {
  test("unauthenticated visitors are redirected from /admin", async ({ page }) => {
    await open(page, "/admin");
    await expect(page).toHaveURL(/\/login/);
  });

  test("customer signs in and lands on the catalogue", async ({ page }) => {
    await login(page, DEMO.customer.email, DEMO.customer.password);
    await expect(page).toHaveURL(/\/products/);
    await open(page, "/account");
    await expect(page.getByRole("heading", { name: /Hello,/i })).toBeVisible();
  });

  test("super admin signs in to the catalogue and can reach the dashboard", async ({ page }) => {
    await login(page, DEMO.superAdmin.email, DEMO.superAdmin.password);
    await expect(page).toHaveURL(/\/products/);
    await open(page, "/admin");
    await expect(page.getByRole("heading", { name: "Dashboard" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Staff & roles" })).toBeVisible();
  });

  test("pharmacist has near-full admin access but no staff page", async ({ page }) => {
    await login(page, DEMO.pharmacist.email, DEMO.pharmacist.password);
    await expect(page).toHaveURL(/\/products/);
    await open(page, "/admin");
    await expect(page.getByRole("link", { name: "Site settings" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Staff & roles" })).toHaveCount(0);

    await open(page, "/admin/users");
    await expect(page).toHaveURL(/\/admin$/);
  });

  test("customer can sign out and the header becomes a guest", async ({ page }) => {
    await login(page, DEMO.customer.email, DEMO.customer.password);
    await open(page, "/account");
    await page.getByRole("button", { name: /Sign out/i }).first().click();
    await expect(page).toHaveURL(/\/login/);
    await expect(page.getByText(/You have been signed out/i)).toBeVisible();
    await expect(
      page.getByRole("link", { name: /Continue to storefront/i }),
    ).toBeVisible();
    await expect(page.getByRole("link", { name: /Back to storefront/i })).toBeVisible();
    const header = page.locator("header");
    await expect(header.getByRole("link", { name: "Account" })).toBeVisible();
    await expect(header.getByText("Demo")).toHaveCount(0);

    await open(page, "/account");
    await expect(page).toHaveURL(/\/login/);
  });

  test("customer cannot access the admin portal", async ({ page }) => {
    await login(page, DEMO.customer.email, DEMO.customer.password);
    await open(page, "/admin");
    await expect(page).toHaveURL(/\/account/);
  });

  test("invalid credentials are rejected", async ({ page }) => {
    await open(page, "/login");
    await page.locator("#email").fill("nobody@example.test");
    await page.locator("#password").fill("wrong-password");
    await page.waitForTimeout(500);
    await page.getByRole("button", { name: "Sign in" }).click();
    await expect(page.getByText(/Invalid email or password/i)).toBeVisible();
    await expect(page).toHaveURL(/\/login/);
  });
});
