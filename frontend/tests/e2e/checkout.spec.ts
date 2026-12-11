import { expect, test } from "@playwright/test";
import {
  addToCart,
  fillCheckoutAddress,
  goToCheckout,
  open,
  registerCustomer,
  uniqueEmail,
} from "./helpers";

test.describe("checkout", () => {
  test("customer can order with cash on delivery and see it in their account", async ({
    page,
  }) => {
    const email = uniqueEmail();
    await registerCustomer(page, email);
    await addToCart(page);
    await goToCheckout(page);

    await fillCheckoutAddress(page);
    await page
      .locator('input[name="paymentMethod"][value="CASH_ON_DELIVERY"]')
      .check();
    await page.locator('input[name="consent"]').check();
    await page.waitForTimeout(700);
    await page.getByRole("button", { name: /Place order/i }).click();

    await page.waitForURL(/\/checkout\/success\//, { timeout: 30_000 });
    const body = await page.locator("body").innerText();
    const orderNumber = body.match(/GH-\d{8}-[A-Z0-9]{5}/)?.[0];
    expect(orderNumber, "order number on confirmation page").toBeTruthy();

    await open(page, "/account/orders");
    await expect(page.getByText(orderNumber!)).toBeVisible();
  });
});
