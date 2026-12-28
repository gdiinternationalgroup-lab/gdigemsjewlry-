import { test, expect } from "@playwright/test";

// This suite is synthetic-only: prevent browser requests from reaching real
// services so failure diagnostics cannot contain external account data.
test.beforeEach(async ({ context }) => {
  await context.route("**/*", async (route) => {
    const url = new URL(route.request().url());
    if ((url.hostname === "localhost" || url.hostname === "127.0.0.1") && url.port === "3002") {
      await route.continue();
    } else {
      await route.abort();
    }
  });
});

test("course guide, navigation and honest unavailable features", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByText("Synthetic staging only")).toBeVisible();
  await page.getByRole("button", { name: /Explore Premium/ }).click();
  await expect(page.getByRole("heading", { name: "GDI Global Premium Membership" })).toBeVisible();
  await page.getByRole("button", { name: /AI Gemstone Valuation/ }).click();
  await page.getByLabel("Measured weight").fill("1.25");
  await expect(page.getByText("6.25 carats", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "← Back", exact: true }).click();
  await page.getByRole("button", { name: /Global Events/ }).click();
  await expect(page.getByRole("heading", { name: "GDI Global Premium Membership" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Secure checkout unavailable" })).toBeDisabled();
  await page.getByRole("button", { name: "Continue with Free Membership" }).click();
  await page.getByRole("button", { name: /Become Our Partner/ }).click();
  await expect(page.getByRole("heading", { name: "GDI Global Premium Membership" })).toBeVisible();
  await page.getByRole("button", { name: "Continue with Free Membership" }).click();
  await page.getByRole("button", { name: "Courses", exact: true }).click();
  await expect(page.getByText("12 outlines", { exact: true })).toBeVisible();
  await expect(page.getByText(/proposed learning outlines for academic review/)).toBeVisible();
  await page.getByLabel("Search course outlines").fill("ethical sourcing");
  await expect(page.getByText("1 outline", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "View Gem Trading" }).click();
  await expect(page.getByRole("heading", { name: "Gem Trading", exact: true })).toBeVisible();
  await expect(page.getByText("To be confirmed", { exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: "Applications not yet available" })).toBeDisabled();
  await page.getByRole("button", { name: "Save outline" }).click();
  await expect(page.getByRole("button", { name: "Saved on this device" })).toBeVisible();
  await page.getByRole("button", { name: "Live Feed", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Live Feed is not available yet" })).toBeVisible();
  await page.getByRole("button", { name: "Notifications", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Notifications are not available yet" })).toBeVisible();
  await page.getByRole("button", { name: "Profile", exact: true }).click();
  await page.getByRole("button", { name: "My Student ID and QR" }).click();
  await expect(page.getByRole("heading", { name: "Your secure pass is coming later" })).toBeVisible();
  await page.getByRole("button", { name: "← Back to Profile" }).click();
  await page.getByRole("button", { name: "About GDI", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Board of Directors" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Business Partners and lecturer information" })).toBeVisible();
  await page.getByRole("button", { name: "← Back to Profile" }).click();
  await expect(page.getByRole("button", { name: "Sign in", exact: true })).toBeDisabled();
  await page.getByRole("button", { name: "Sign in with email code or link" }).click();
  await expect(page.getByRole("heading", { name: "Email sign-in" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Send sign-in email" })).toBeDisabled();
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(page.getByRole("button", { name: "Create account", exact: true })).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});

test("manifest is standalone and callback fails closed without a configured backend", async ({ request }) => {
  const manifest = await request.get("/manifest.webmanifest");
  expect(manifest.ok()).toBeTruthy();
  expect((await manifest.json()).display).toBe("standalone");
  const callback = await request.get("/auth/callback?code=synthetic", { maxRedirects: 0 });
  expect(callback.status()).toBe(303);
  expect(callback.headers().location).toBe("/?auth=unavailable");
  expect(callback.headers()["cache-control"]).toBe("no-store");
});

// These mocked browser cases validate navigation only, not backend authorization.
test("verified entitlement returns to selected feature", async ({ page }) => {
  await page.route("**/api/premium/entitlement", async route => route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ status: "active" }) }));
  await page.goto("/");
  await page.getByRole("button", { name: /Global Events/ }).click();
  await expect(page.getByRole("heading", { name: "Event listings are not connected yet" })).toBeVisible();
  await page.getByRole("button", { name: "← Back to Home" }).click();
  await page.getByRole("button", { name: /Become Our Partner/ }).click();
  await expect(page.getByRole("heading", { name: "Partnership inquiries are not connected yet" })).toBeVisible();
});

test("non-entitled member sees offer and cannot start checkout", async ({ page }) => {
  await page.route("**/api/premium/entitlement", async route => route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ status: "not_entitled" }) }));
  await page.goto("/");
  await page.getByRole("button", { name: /Global Events/ }).click();
  await expect(page.getByText(/No current premium entitlement was found/)).toBeVisible();
  await expect(page.getByRole("button", { name: "Secure checkout unavailable" })).toBeDisabled();
});
