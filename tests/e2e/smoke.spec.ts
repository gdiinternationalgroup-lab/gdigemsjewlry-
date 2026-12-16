import { expect, test } from "@playwright/test";

test("all four application servers expose liveness responses", async ({ request }) => {
  for (const [name, port] of [["Academy", 3100], ["Master OS", 3101], ["Shop", 3102], ["Service Hub", 3103]] as const) {
    const response = await request.get(`http://127.0.0.1:${port}/api/health/live`);
    expect(response.status(), name).toBe(200);
    expect(await response.json()).toMatchObject({ status: "ok" });
  }
});

test("Academy homepage renders its primary content and local images", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: /sri lanka's finest gem education/i })).toBeVisible();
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
});

test("Academy course catalog fails safely when its read API is unavailable", async ({ page }) => {
  const backendRequests: string[] = [];
  const browserErrors: string[] = [];
  const failedRequests: string[] = [];
  page.on("pageerror", (error) => browserErrors.push(error.message));
  page.on("requestfailed", (request) => failedRequests.push(`${request.method()} ${request.url()}: ${request.failure()?.errorText ?? "failed"}`));
  await page.route("**/*", async (route) => {
    const url = route.request().url();
    if (url.includes("/rest/v1/courses")) {
      backendRequests.push(url);
      await route.fulfill({
        status: 503,
        contentType: "application/json",
        body: JSON.stringify({ message: "Synthetic backend unavailable" }),
      });
      return;
    }
    await route.continue();
  });
  await page.goto("/courses");
  try {
    await expect(page.getByRole("alert")).toContainText(/course information is temporarily unavailable/i);
  } catch (error) {
    const pageText = await page.locator("body").innerText();
    const message = error instanceof Error ? error.message : String(error);
    throw new Error(`${message}\nURL ${page.url()}; intercepted course reads: ${JSON.stringify(backendRequests)}\nBrowser errors: ${JSON.stringify(browserErrors)}\nFailed requests: ${JSON.stringify(failedRequests)}\nPage text: ${pageText.slice(0, 1200)}`);
  }
  await expect(page.getByRole("main").getByRole("link", { name: /contact admissions/i })).toHaveAttribute("href", "mailto:admissions@gdigems.lk");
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
