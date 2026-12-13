import { expect, test } from "@playwright/test";
import { addToCart, open } from "./helpers";

test.describe("storefront", () => {
  test("homepage renders the hero and catalogue sections", async ({ page }) => {
    await open(page, "/");
    await expect(
      page.getByRole("heading", { name: /Your area neighbourhood pharmacy/i }),
    ).toBeVisible();
    await expect(page.getByText(/Shop by category/i).first()).toBeVisible();
    await expect(page.getByText(/Featured products/i).first()).toBeVisible();
  });

  test("search suggestions API returns products", async ({ request }) => {
    const res = await request.get("/api/search?q=vit");
    expect(res.ok()).toBeTruthy();
    const body = await res.json();
    expect(Array.isArray(body.products)).toBeTruthy();
    expect(body.products.length).toBeGreaterThan(0);
  });

  test("catalogue supports sorting and lists products", async ({ page }) => {
    await open(page, "/products");
    await expect(page.getByRole("heading", { name: /Shop all products/i })).toBeVisible();
    expect(await page.locator('a[href^="/products/"]').count()).toBeGreaterThan(0);

    await page.getByLabel("Sort products").selectOption("price-asc");
    await expect(page).toHaveURL(/sort=price-asc/);
  });

  test("a product can be added to the cart", async ({ page }) => {
    await addToCart(page);
    await open(page, "/cart");
    await expect(page.getByText("Paracetamol 500mg Tablets (20 Pack)")).toBeVisible();
    await expect(
      page.getByRole("link", { name: /Proceed to checkout/i }),
    ).toBeVisible();
  });
});
