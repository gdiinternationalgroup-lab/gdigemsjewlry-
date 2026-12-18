import { expect, test } from "@playwright/test";

for (const width of [390, 1440]) {
  test(`Arena catalogue and detail images at ${width}px`, async ({ page }) => {
    test.setTimeout(180_000);
    await page.setViewportSize({ width, height: 900 });
    async function checkPage() {
      const photos = page.locator("main img");
      await expect(photos.first()).toBeAttached();
      await photos.evaluateAll((images) => Promise.all(images.map(async (node) => {
        const image = node as HTMLImageElement;
        image.loading = "eager";
        await image.decode();
        if (!image.naturalWidth) throw new Error(image.currentSrc);
      })));
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width + 1);
    }
    await page.goto("/courses");
    const cards = page.locator("article[data-course-slug]");
    await expect(cards).toHaveCount(12);
    await checkPage();
    const slugs = await cards.evaluateAll((items) => items.map((item) => item.getAttribute("data-course-slug")));
    expect(new Set(slugs).size).toBe(12);
    for (const slug of slugs) {
      expect(slug).toMatch(/^[a-z0-9-]+$/);
      const card = page.locator(`article[data-course-slug="${slug}"]`);
      await expect(card.locator("img").first()).toBeVisible();
      const button = card.locator("a.btn-jewel");
      await expect(button).toHaveAttribute("href", `/courses/${slug}`);
      await button.click();
      await expect(page).toHaveURL(`/courses/${slug}`);
      await expect(page.locator("main h1").first()).toBeVisible();
      await checkPage();
      await page.goto("/courses");
    }
  });
}
