import { expect, test } from "@playwright/test";
import { DEMO, addToCart, goToCheckout, login } from "./helpers";

test.describe("checkout payment options", () => {
  test("M-Pesa is offered and cards are clearly not enabled", async ({ page }) => {
    await login(page, DEMO.customer.email, DEMO.customer.password);
    await addToCart(page);
    await goToCheckout(page);

    await expect(page.getByText(/M-Pesa/i).first()).toBeVisible();
    await expect(page.locator("#mpesaPhone")).toBeVisible();
    await expect(page.getByText(/Card payments are coming soon/i)).toBeVisible();
  });
});
