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
    "/", "/about", "/academic", "/academy", "/courses", "/courses/gemmology-basic-level-1",
    "/courses/gem-trading", "/future", "/government", "/international-market", "/jobs",
    "/library", "/library/unreviewed-item", "/service-hub", "/shop",
  ];

  for (const route of routes) {
    const response = await request.get(`http://127.0.0.1:3100${route}`);
    expect(response.status(), route).toBe(200);
  }

  const unreviewedCourse = await request.get("http://127.0.0.1:3100/courses/unreviewed-course");
  expect(unreviewedCourse.status()).toBe(404);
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

test("GDI homepage separates public platforms from the Academy and stays source-accurate", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: /explore the world of gems.*with a little more clarity/i })).toBeVisible();
  await expect(page.getByText(/one place to explore GDI's public platforms/i)).toBeVisible();
  await expect(page.getByRole("heading", { name: "Find your way in." })).toBeVisible();
  await expect(page.locator(".home-platform-card")).toHaveCount(4);
  const shopPreview = page.locator('a.home-platform-card[href="/shop"]');
  await expect(shopPreview).toHaveCount(1);
  await expect(shopPreview).toContainText(/no products, stock, orders or checkout/i);

  const mainNavigation = page.getByRole("navigation", { name: "Main navigation" });
  for (const [label, href] of [["Home", "/"], ["Academy", "/academy"], ["Service Hub", "/service-hub"], ["Online Store", "/shop"], ["About", "/about"], ["Live Feed / Market", "/international-market"]] as const) {
    await expect(mainNavigation.getByRole("link", { name: label, exact: true })).toHaveAttribute("href", href);
  }
  await expect(page.getByRole("link", { name: "About GDI", exact: true }).first()).toHaveAttribute("href", "/about");
  await expect(page.getByText("No. 265, Akkaravita, Gampaha, Sri Lanka.", { exact: true })).toBeVisible();
  await expect(page.getByText(/phone, email and other contact channels await verification/i)).toBeVisible();
  await expect(page.getByText(/this is not a live data feed or price service/i)).toBeVisible();
  await expect(page.locator('a[href^="mailto:"]')).toHaveCount(0);
  await expect(page.locator("form")).toHaveCount(0);

  const heroImage = page.locator(".home-hero img").first();
  await expect.poll(() => heroImage.evaluate((image) => (image as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
  const brokenLocalImages = await page.locator("img").evaluateAll((images) =>
    images
      .filter((image) => image instanceof HTMLImageElement && image.src.startsWith(window.location.origin) && image.complete && image.naturalWidth === 0)
      .map((image) => (image as HTMLImageElement).src),
  );
  expect(brokenLocalImages).toEqual([]);
});

test("course catalogue search and category URL state work", async ({ page }) => {
  await page.goto("/courses?category=Jewellery%20Design");
  await expect(page.getByRole("heading", { name: /the complete course guide/i })).toBeVisible();
  await expect(page.getByRole("button", { name: "Jewellery Design", exact: true })).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("[data-course-slug]")).toHaveCount(2);
  await expect(page.getByRole("link", { name: "Jewellery Design (Manual)" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Jewellery CAD/CAM" })).toBeVisible();

  await page.getByRole("button", { name: "All disciplines", exact: true }).click();
  await expect(page).toHaveURL(/\/courses(?:\?.*)?$/);
  await page.getByRole("searchbox", { name: "Search course titles and topics" }).fill("ethical sourcing");
  await expect(page.locator("[data-course-slug]")).toHaveCount(1);
  await expect(page.getByRole("link", { name: "Gem Trading" })).toBeVisible();
  await expect(page.getByText(/latest 20% increase supplied in the conversation/i)).toBeVisible();
  await expect(page.getByText(/356 or 360 training hours/i)).toBeVisible();
});

test("course bookmarks persist locally and filter to the saved course", async ({ page }) => {
  await page.goto("/courses");
  const saveButton = page.getByRole("button", { name: "Save course: Gemmology - Basic Level 1" });
  await expect(saveButton).toBeEnabled();
  await saveButton.click();

  await expect(page.getByRole("button", { name: "Remove saved course: Gemmology - Basic Level 1" })).toBeVisible();
  const savedToggle = page.getByRole("button", { name: "Saved courses 1", exact: true });
  await expect(savedToggle).toBeVisible();
  await savedToggle.click();
  await expect(savedToggle).toHaveAttribute("aria-pressed", "true");
  await expect(page).toHaveURL(/\/courses\?saved=1$/);
  await expect(page.locator("[data-course-slug]")).toHaveCount(1);
  await expect(page.locator('[data-course-slug="gemmology-basic-level-1"]')).toBeVisible();

  await page.reload();
  await expect(page.locator('[data-course-slug="gemmology-basic-level-1"]')).toBeVisible();
  await page.getByRole("button", { name: "Remove saved course: Gemmology - Basic Level 1" }).click();
  await expect(page.getByRole("heading", { name: "Your saved list is ready" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Saved courses 0", exact: true })).toBeVisible();
});

test("course detail presents the PDF hours, days, fees and proposed outlines", async ({ page }) => {
  await page.goto("/courses/gemmology-basic-level-1");
  await expect(page.getByRole("heading", { name: "Gemmology - Basic Level 1", exact: true })).toBeVisible();
  await expect(page.locator(".course-fact").filter({ hasText: "Training hours" })).toContainText("40 hours");
  await expect(page.locator(".course-fact").filter({ hasText: "Training days" })).toContainText("5");
  await expect(page.locator(".course-fact").filter({ hasText: "Individual fee" })).toContainText("72,000");
  await expect(page.getByText("Gemstone formation, mineral families and common gem varieties", { exact: true })).toBeVisible();

  await page.getByText(/Proposed practical learning activities/).click();
  await expect(page.getByText("Examine labelled specimens using a loupe and microscope under supervision", { exact: true })).toBeVisible();
  await page.getByText(/Expected learning outcomes/).click();
  await expect(page.getByText("Recognise common gem varieties and describe observable features", { exact: true })).toBeVisible();
  await expect(page.getByText(/lecturer approval/i)).toBeVisible();
  await expect(page.getByText(/individual fees use the latest 20% increase supplied in the conversation/i)).toBeVisible();
  await expect(page.locator("form")).toHaveCount(0);
});

test("About page distinguishes verified information from owner-review items", async ({ page }) => {
  await page.goto("/about");
  await expect(page.getByRole("heading", { name: /an academy identity, presented with care/i })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Vision and mission" })).toBeVisible();
  await expect(page.getByText(/no owner-approved vision or mission statement was supplied/i)).toBeVisible();
  await expect(page.getByRole("heading", { name: "People and campus" })).toBeVisible();
  await expect(page.getByText(/no unverified staff names, titles or portraits are shown/i)).toBeVisible();
  await expect(page.getByText(/the supplied PDF spells the locality.*Akarawita/i)).toBeVisible();
  await expect(page.locator(".about-review-card")).toHaveCount(4);
  await expect(page.locator('a[href^="mailto:"]')).toHaveCount(0);
  await expect(page.locator("form")).toHaveCount(0);
});

test("registration is blocked on the public-only site", async ({ page }) => {
  await page.goto("/register");
  await expect(page).toHaveURL(/\/#contact$/);
  await expect(page.locator("form")).toHaveCount(0);
});

test("academic and market routes retain review notices", async ({ page }) => {
  await page.goto("/academic");
  await expect(page.getByRole("heading", { name: /gdi academy academic information/i })).toBeVisible();
  await expect(page.getByText(/this page makes no accreditation, nvq, diploma, or postgraduate-pathway claim/i)).toBeVisible();

  await page.goto("/international-market");
  await expect(page.getByRole("heading", { name: /international market information/i })).toBeVisible();
  await expect(page.getByText(/no trade, export, valuation, brokerage, or booking service is offered/i)).toBeVisible();
});

test("public library, Academy Service Hub and Online Store remain informational", async ({ page }) => {
  await page.goto("/library");
  await expect(page.getByRole("heading", { name: /gdi academy library/i })).toBeVisible();
  await expect(page.getByText(/restricted publications and downloads are not available/i)).toBeVisible();

  await page.goto("/service-hub");
  await expect(page.getByRole("heading", { name: /gem and jewellery service hub.*coming soon/i })).toBeVisible();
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
  await page.goto("http://127.0.0.1:3102/", { waitUntil: "domcontentloaded" });
  await expect(page.getByRole("heading", { name: /online store.*coming soon/i })).toBeVisible();
  await expect(page.getByText(/product inquiries, orders, checkout, payment, shipping, returns, and refunds are not available/i)).toBeVisible();
  await expect(page.locator("form")).toHaveCount(0);

  await page.goto("http://127.0.0.1:3103/", { waitUntil: "domcontentloaded" });
  await expect(page.getByRole("heading", { name: /gem and jewellery service hub.*coming soon/i })).toBeVisible();
  await expect(page.getByText(/requests, bookings, quotations, payments, and request tracking are not available/i)).toBeVisible();
  await expect(page.locator("form")).toHaveCount(0);
});

test.describe("mobile layout smoke", () => {
  test.use({ viewport: { width: 375, height: 812 } });

  for (const route of ["/", "/about", "/academy", "/courses", "/courses/gemmology-basic-level-1", "/academic", "/international-market"]) {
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

  test("mobile navigation opens, exposes links, and closes on navigation", async ({ page }) => {
    await page.goto("/");
    const trigger = page.getByRole("button", { name: "Open navigation menu" });
    await trigger.click();
    const mobileNav = page.getByRole("navigation", { name: "Main navigation" });
    await expect(mobileNav).toBeVisible();
    await expect(page.getByRole("button", { name: "Close navigation menu" })).toHaveAttribute("aria-expanded", "true");
    await mobileNav.getByRole("button", { name: "Open Academy menu" }).click();
    await expect(mobileNav.getByRole("link", { name: /^Courses\b/ })).toBeVisible();
    await expect(mobileNav.getByRole("link", { name: /^Jobs & careers\b/ })).toBeVisible();
    await expect(mobileNav.getByRole("link", { name: /^Government opportunities\b/ })).toBeVisible();
    await expect(mobileNav.getByRole("link", { name: /^Registration\b/ })).toBeVisible();
    await mobileNav.getByRole("link", { name: /^Courses\b/ }).click();
    await expect(page).toHaveURL(/\/courses$/);
    await expect(page.getByRole("navigation", { name: "Main navigation" })).toBeHidden();
  });
});
