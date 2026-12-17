import { expect, test } from "@playwright/test";

test("all four application servers expose liveness responses", async ({ request }) => {
  for (const [name, port] of [["Academy", 3100], ["Master OS", 3101], ["Shop", 3102], ["Service Hub", 3103]] as const) {
    const response = await request.get(`http://127.0.0.1:${port}/api/health/live`);
    expect(response.status(), name).toBe(200);
    expect(await response.json()).toMatchObject({ status: "ok" });
  }
});

test("Academy public information routes respond without Supabase configuration", async ({ request }) => {
  const routes = [
    "/", "/about", "/academic", "/academy", "/courses", "/courses/unreviewed-course",
    "/future", "/government", "/international-market", "/jobs", "/library",
    "/library/unreviewed-item", "/service-hub", "/shop",
  ];

  for (const route of routes) {
    const response = await request.get(`http://127.0.0.1:3100${route}`);
    expect(response.status(), route).toBe(200);
  }
});

test("public-only server blocks authentication, dashboards, and non-health APIs", async ({ request }) => {
  for (const route of ["/login", "/register", "/forgot-password", "/update-password", "/auth/callback", "/student", "/student/attendance", "/student/qr"]) {
    const response = await request.get(`http://127.0.0.1:3100${route}`, { maxRedirects: 0 });
    expect(response.status(), route).toBe(307);
    expect(response.headers().location).toContain("/#contact");
  }

  for (const route of ["/api", "/api/health/supabase"]) {
    const api = await request.get(`http://127.0.0.1:3100${route}`, { maxRedirects: 0 });
    expect(api.status(), route).toBe(404);
    expect(await api.json(), route).toMatchObject({ error: expect.stringContaining("public-only site") });
  }
});

test("Academy homepage renders approved public copy and local images", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: /gem & jewellery education from sri lanka/i })).toBeVisible();
  await expect(page.getByRole("link", { name: /online store · coming soon/i }).first()).toHaveAttribute("href", "/shop");
  await expect(page.getByText("No. 265, Akkaravita, Gampaha, Sri Lanka.", { exact: true })).toBeVisible();
  await expect(page.getByRole("link", { name: /explore academy/i }).first()).toHaveAttribute("href", "/academy");
  await expect(page.getByText(/course, staff, campus, qualification, regulatory, and market details are being reviewed/i)).toBeVisible();
  await expect(page.locator('a[href^="mailto:"]')).toHaveCount(0);

  await page.evaluate(async () => Promise.all(Array.from(document.images).map((image) => image.decode().catch(() => undefined))));
  const brokenLocalImages = await page.locator("img").evaluateAll((images) =>
    images
      .filter((image) => image instanceof HTMLImageElement && image.src.startsWith(window.location.origin) && image.complete && image.naturalWidth === 0)
      .map((image) => (image as HTMLImageElement).src),
  );
  expect(brokenLocalImages).toEqual([]);
});

test("registration is blocked on the public-only site", async ({ page }) => {
  await page.goto("/register");
  await expect(page).toHaveURL(/\/#contact$/);
  await expect(page.locator("form")).toHaveCount(0);
});

test("course, academic, and market routes publish no unapproved details", async ({ page }) => {
  await page.goto("/courses");
  await expect(page.getByRole("heading", { name: /gdi academy course information/i })).toBeVisible();
  await expect(page.getByText(/no current course listing or accreditation claim is advertised/i)).toBeVisible();
  await expect(page.locator("form")).toHaveCount(0);

  await page.goto("/academic");
  await expect(page.getByRole("heading", { name: /gdi academy academic information/i })).toBeVisible();
  await expect(page.getByText(/this page makes no accreditation, nvq, diploma, or postgraduate-pathway claim/i)).toBeVisible();

  await page.goto("/international-market");
  await expect(page.getByRole("heading", { name: /international market information/i })).toBeVisible();
  await expect(page.getByText(/no trade, export, valuation, brokerage, or booking service is offered/i)).toBeVisible();
});

test("lecturer and public library details remain withheld pending approval", async ({ page }) => {
  await page.goto("/about#lecturers");
  await expect(page.getByRole("heading", { name: /lecturer and staff profiles/i })).toBeVisible();
  await expect(page.getByText(/no individual names, titles, biographies, qualifications, or portraits are published/i)).toBeVisible();

  await page.goto("/library");
  await expect(page.getByRole("heading", { name: /gdi academy library/i })).toBeVisible();
  await expect(page.getByText(/restricted publications and downloads are not available/i)).toBeVisible();
});

test("Academy Service Hub and Online Store are clearly Coming Soon and non-operational", async ({ page }) => {
  await page.goto("/service-hub");
  await expect(page.getByRole("heading", { name: /gem & jewellery service hub.*coming soon/i })).toBeVisible();
  await expect(page.getByText(/requests, bookings, quotations, payments, and request tracking are not available/i)).toBeVisible();
  await expect(page.locator("form")).toHaveCount(0);
  await expect(page.getByRole("button", { name: /request|book|submit/i })).toHaveCount(0);

  await page.goto("/shop");
  await expect(page.getByRole("heading", { name: /online store.*coming soon/i })).toBeVisible();
  await expect(page.getByText(/no gemstones or jewellery are listed for sale/i)).toBeVisible();
  await expect(page.getByText(/product inquiries, orders, checkout, payment, shipping, returns, and refunds are not available/i)).toBeVisible();
  await expect(page.locator("form")).toHaveCount(0);
  await expect(page.getByRole("button", { name: /rotate|request dossier|buy|checkout/i })).toHaveCount(0);
});

test("Master OS protects staff routes and offers account recovery", async ({ page }) => {
  await page.goto("http://127.0.0.1:3101/dashboard");
  await expect(page).toHaveURL(/\/login/);
  await expect(page.getByRole("link", { name: /forgot password/i })).toHaveAttribute("href", "/forgot-password");
});

test("Standalone Shop and Service Hub remain non-operational previews", async ({ page }) => {
  await page.goto("http://127.0.0.1:3102/");
  await expect(page.getByRole("heading", { name: /online store.*coming soon/i })).toBeVisible();
  await expect(page.getByText(/product inquiries, orders, checkout, payment, shipping, returns, and refunds are not available/i)).toBeVisible();
  await expect(page.locator("form")).toHaveCount(0);

  await page.goto("http://127.0.0.1:3103/");
  await expect(page.getByRole("heading", { name: /gem & jewellery service hub.*coming soon/i })).toBeVisible();
  await expect(page.getByText(/requests, bookings, quotations, payments, and request tracking are not available/i)).toBeVisible();
  await expect(page.locator("form")).toHaveCount(0);
});

test.describe("mobile layout smoke", () => {
  test.use({ viewport: { width: 375, height: 812 } });

  for (const route of ["/", "/about", "/academy", "/courses", "/academic", "/international-market"]) {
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
