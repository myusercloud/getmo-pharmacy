import { expect, test } from "@playwright/test";
import { DEMO, FIXTURE_IMAGE, login, open } from "./helpers";

test.describe("prescriptions", () => {
  test("customer can upload a prescription and open the private document", async ({
    page,
  }) => {
    await login(page, DEMO.customer.email, DEMO.customer.password);
    await open(page, "/prescriptions/upload");

    await page.locator("#customerName").fill("Demo Customer");
    await page.locator("#pres-phone").fill("0712345678");
    await page.locator("#pres-email").fill(DEMO.customer.email);
    await page.locator('input[type="file"]').setInputFiles(FIXTURE_IMAGE);
    await page.locator('input[name="consent"]').check();
    await page.waitForTimeout(700);
    await page.getByRole("button", { name: /Submit prescription/i }).click();
    await expect(page.getByText(/Prescription received/i)).toBeVisible({
      timeout: 30_000,
    });

    await open(page, "/account/prescriptions");
    const link = page.getByRole("link", { name: /View document/i }).first();
    await expect(link).toBeVisible();
    const href = await link.getAttribute("href");
    expect(href).toBeTruthy();

    const res = await page.request.get(new URL(href!, page.url()).toString());
    expect(res.ok()).toBeTruthy();
    expect(res.headers()["content-type"]).toContain("image/png");
  });
});
