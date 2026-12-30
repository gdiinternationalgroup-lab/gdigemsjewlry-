import { test, expect } from "@playwright/test";

test("worker caches only public images and does not serve account APIs offline", async ({ page, context }) => {
  // A synthetic local-only page; the worker itself only precaches same-origin
  // public assets from its fixed allowlist. No accounts or backend are enabled.
  await context.route("**/*", async (route) => {
    const url = new URL(route.request().url());
    if ((url.hostname === "localhost" || url.hostname === "127.0.0.1") && url.port === "3002") await route.continue();
    else await route.abort();
  });
  await page.goto("/");
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => true));
  await expect.poll(() => page.evaluate(() => Boolean(navigator.serviceWorker.controller))).toBe(true);

  const cachedPaths = await page.evaluate(async () => {
    const cache = await caches.open("gdi-student-public-v1");
    return (await cache.keys()).map((request) => new URL(request.url).pathname).sort();
  });
  expect(cachedPaths).toEqual(["/images/gem-ruby.webp", "/images/icon-192.png", "/images/icon-512.png"]);

  await context.setOffline(true);
  try {
    const offline = await page.evaluate(async () => {
      const imageLoaded = await new Promise<boolean>((resolve) => {
        const image = new Image();
        image.onload = () => resolve(image.naturalWidth > 0);
        image.onerror = () => resolve(false);
        image.src = "/images/icon-192.png";
      });
      const apiAvailable = await fetch("/api/premium/entitlement").then(() => true, () => false);
      const pageCached = await caches.match("/").then(Boolean);
      const apiCached = await caches.match("/api/premium/entitlement").then(Boolean);
      return { imageLoaded, apiAvailable, pageCached, apiCached };
    });
    expect(offline).toEqual({ imageLoaded: true, apiAvailable: false, pageCached: false, apiCached: false });
  } finally {
    await context.setOffline(false);
  }
});
