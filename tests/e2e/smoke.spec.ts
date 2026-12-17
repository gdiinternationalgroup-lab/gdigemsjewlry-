import { expect, test } from "@playwright/test";

test("all four application servers expose liveness responses", async ({ request }) => {
  for (const [name, port] of [["Academy", 3100], ["Master OS", 3101], ["Shop", 3102], ["Service Hub", 3103]] as const) {
    const response = await request.get(`http://127.0.0.1:${port}/api/health/live`);
    expect(response.status(), name).toBe(200);
    expect(await response.json()).toMatchObject({ status: "ok" });
  }
});

test("Academy routes respond without a Supabase environment", async ({ request }) => {
  const routes = [
    "/", "/about", "/academic", "/academy", "/courses", "/courses/no-such-course",
    "/future", "/government", "/international-market", "/jobs", "/library",
    "/library/no-such-item", "/service-hub", "/shop", "/login", "/register",
    "/forgot-password", "/update-password", "/student", "/student/attendance", "/student/qr",
  ];

  for (const route of routes) {
    const response = await request.get(`http://127.0.0.1:3100${route}`);
    expect(response.status(), route).toBe(200);
  }
});

test("Academy homepage renders its primary content and local images", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: /gem & jewellery education from sri lanka/i })).toBeVisible();
  await expect(page.getByRole("link", { name: /view shop preview/i }).first()).toHaveAttribute("href", "/shop");
  await expect(page.getByText("No. 265, Akkaravita, Gampaha, Sri Lanka.", { exact: true })).toBeVisible();
  await expect(page.getByRole("link", { name: /explore academy/i })).toHaveAttribute("href", "/academy");
  await expect(page.getByRole("link", { name: /contact admissions/i }).first()).toHaveAttribute("href", "/#contact");

  await page.evaluate(async () => Promise.all(Array.from(document.images).map((image) => image.decode().catch(() => undefined))));
  const brokenLocalImages = await page.locator("img").evaluateAll((images) =>
    images
      .filter((image) => image instanceof HTMLImageElement && image.src.startsWith(window.location.origin) && image.complete && image.naturalWidth === 0)
      .map((image) => (image as HTMLImageElement).src),
  );
  expect(brokenLocalImages).toEqual([]);
});

test("Academy exposes sign-in and recovery while registration stays safely paused", async ({ page }) => {
  await page.goto("/login");
  await expect(page.getByRole("heading", { name: /sign in to gdi academy/i })).toBeVisible();
  await expect(page.getByRole("link", { name: /forgot password/i })).toHaveAttribute("href", "/forgot-password");

  await page.goto("/register");
  await expect(page.getByRole("heading", { name: /online registration is temporarily unavailable/i })).toBeVisible();
  await expect(page.getByRole("main").getByRole("link", { name: /contact admissions/i })).toHaveAttribute("href", "mailto:admissions@gdigems.lk");
  await expect(page.locator("form")).toHaveCount(0);

  await page.goto("/student/qr");
  await expect(page.getByRole("heading", { name: /private qr access is being verified/i })).toBeVisible();
  await expect(page.getByRole("button", { name: /generate|refresh secure pass/i })).toHaveCount(0);
});

test("Academy course catalog fails safely with no backend configuration", async ({ page }) => {
  await page.goto("/courses");
  await expect(page.getByRole("alert")).toContainText(/course information is temporarily unavailable/i);
  await expect(page.getByRole("main").locator('a[href="mailto:admissions@gdigems.lk"]')).toBeVisible();
});

test("Master OS protects staff routes and offers account recovery", async ({ page }) => {
  await page.goto("http://127.0.0.1:3101/dashboard");
  await expect(page).toHaveURL(/\/login/);
  await expect(page.getByRole("link", { name: /forgot password/i })).toHaveAttribute("href", "/forgot-password");
});

test("Academy integrated Service Hub and Shop routes are non-operational previews", async ({ page }) => {
  await page.goto("/service-hub");
  await expect(page.getByRole("heading", { name: /gem & jewellery service hub/i })).toBeVisible();
  await expect(page.getByText(/requests, bookings, quotations, payments, and request tracking are not available/i)).toBeVisible();
  await expect(page.locator("form")).toHaveCount(0);
  await expect(page.getByRole("button", { name: /request|book|submit/i })).toHaveCount(0);

  await page.goto("/shop");
  await expect(page.getByRole("heading", { name: /online gem shop preview/i })).toBeVisible();
  await expect(page.getByText(/no gemstones or jewellery are listed for sale/i)).toBeVisible();
  await expect(page.getByText(/product inquiries, orders, checkout, payment, shipping, returns, and refunds are not available/i)).toBeVisible();
  await expect(page.locator("form")).toHaveCount(0);
  await expect(page.getByRole("button", { name: /rotate|request dossier|buy|checkout/i })).toHaveCount(0);
});

test("Academy academic and market pages do not promise unavailable Service Hub actions", async ({ page }) => {
  await page.goto("/academic");
  await expect(page.getByRole("heading", { name: /service hub preview/i })).toBeVisible();
  await expect(page.getByText(/does not accept lab requests, quotations, bookings, or export-service inquiries/i)).toBeVisible();

  await page.goto("/international-market");
  await expect(page.getByText(/this page does not provide trade, export, valuation, or booking services/i)).toBeVisible();
  await expect(page.getByText(/service requests, quotations, and bookings are not available/i)).toBeVisible();
});

test("Standalone Shop and Service Hub state workflows are unavailable", async ({ page }) => {
  await page.goto("http://127.0.0.1:3102/");
  await expect(page.getByRole("heading", { name: /online gem shop preview/i })).toBeVisible();
  await expect(page.getByText(/product inquiries, orders, checkout, payment, shipping, returns, and refunds are not available/i)).toBeVisible();
  await expect(page.locator("form")).toHaveCount(0);

  await page.goto("http://127.0.0.1:3103/");
  await expect(page.getByRole("heading", { name: /gem & jewellery service hub preview/i })).toBeVisible();
  await expect(page.getByText(/requests, bookings, quotations, payments, and request tracking are not available/i)).toBeVisible();
  await expect(page.locator("form")).toHaveCount(0);
});

test.describe("mobile layout smoke", () => {
  test.use({ viewport: { width: 375, height: 812 } });

  for (const route of ["/", "/courses", "/login"]) {
    test(`Academy ${route} fits a 375px viewport`, async ({ page }) => {
      await page.goto(route);
      await expect(page.locator("body")).toBeVisible();
      const width = await page.evaluate(() => document.documentElement.scrollWidth);
      const overflowingElements = await page.locator("body *").evaluateAll((elements) =>
        elements
          .map((element) => {
            const rect = element.getBoundingClientRect();
            return {
              tag: element.tagName.toLowerCase(),
              className: typeof element.className === "string" ? element.className : "",
              left: Math.round(rect.left),
              right: Math.round(rect.right),
              width: Math.round(rect.width),
            };
          })
          .filter((element) => element.right > 376 && element.width > 0)
          .slice(0, 8),
      );
      expect(width, `Horizontal overflow: ${JSON.stringify(overflowingElements)}`).toBeLessThanOrEqual(376);
    });
  }
});
