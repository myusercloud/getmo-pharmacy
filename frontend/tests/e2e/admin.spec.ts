import { expect, test } from "@playwright/test";
import { DEMO, login, open } from "./helpers";

test.describe("admin console", () => {
  test("super admin can reach the core admin screens", async ({ page }) => {
    await login(page, DEMO.superAdmin.email, DEMO.superAdmin.password);
    await open(page, "/admin");
    await expect(page.getByRole("heading", { name: "Dashboard" })).toBeVisible();
    await expect(page.getByText("Total sales")).toBeVisible();

    await open(page, "/admin/products");
    await expect(page.getByRole("heading", { name: "Products" })).toBeVisible();
    await expect(page.getByRole("link", { name: "New product" })).toBeVisible();

    await open(page, "/admin/orders");
    await expect(page.getByRole("heading", { name: "Orders" })).toBeVisible();
    await expect(page.getByText(/GH-SEED-/).first()).toBeVisible();

    await open(page, "/admin/transactions");
    await expect(page.getByRole("heading", { name: "Transactions" })).toBeVisible();

    await open(page, "/admin/prescriptions");
    await expect(page.getByRole("heading", { name: "Prescriptions" })).toBeVisible();

    await open(page, "/admin/customers");
    await expect(page.getByRole("heading", { name: "Customers" })).toBeVisible();

    await open(page, "/admin/settings");
    await expect(page.getByRole("heading", { name: "Site settings" })).toBeVisible();
  });
});
