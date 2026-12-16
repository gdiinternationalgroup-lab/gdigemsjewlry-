import { expect, test } from "@playwright/test";

test("all four application servers expose liveness responses", async ({ request }) => {
  for (const [name, port] of [["Academy", 3100], ["Master OS", 3101], ["Shop", 3102], ["Service Hub", 3103]] as const) {
    const response = await request.get(`http://127.0.0.1:${port}/api/health/live`);
    expect(response.status(), name).toBe(200);
    expect(await response.json()).toMatchObject({ status: "ok" });
  }
});

test("Academy exposes sign-in, recovery and stronger registration constraints", async ({ page }) => {
  await page.goto("/login");
  await expect(page.getByRole("heading", { name: /sign in to gdi academy/i })).toBeVisible();
  await expect(page.getByRole("link", { name: /forgot password/i })).toHaveAttribute("href", "/forgot-password");

  await page.goto("/register");
  await expect(page.getByLabel(/password \(12\+ characters\)/i)).toHaveAttribute("minlength", "12");
});

test("Master OS protects staff routes and offers account recovery", async ({ page }) => {
  await page.goto("http://127.0.0.1:3101/dashboard");
  await expect(page).toHaveURL(/\/login/);
  await expect(page.getByRole("link", { name: /forgot password/i })).toHaveAttribute("href", "/forgot-password");
});

test("Shop and Service Hub explicitly state that transaction workflows are not live", async ({ page }) => {
  await page.goto("http://127.0.0.1:3102/");
  await expect(page.getByText(/checkout, payment, orders, shipping and refunds are not available/i)).toBeVisible();
  await page.goto("http://127.0.0.1:3103/");
  await expect(page.getByText(/service requests, booking, quotations, payment and request tracking are not available/i)).toBeVisible();
});

test.describe("mobile layout smoke", () => {
  test.use({ viewport: { width: 375, height: 812 } });

  for (const route of ["/", "/courses", "/login"]) {
    test(`Academy ${route} fits a 375px viewport`, async ({ page }) => {
      await page.goto(route);
      await expect(page.locator("body")).toBeVisible();
      const width = await page.evaluate(() => document.documentElement.scrollWidth);
      expect(width).toBeLessThanOrEqual(376);
    });
  }
});
