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
    "/courses/gem-trading", "/future", "/government", "/higher-education", "/international-market", "/jobs",
    "/library", "/library/unreviewed-item", "/live", "/portfolio", "/service-hub",
    "/service-hub/international-partnership", "/service-hub/global-events", "/service-hub/global-tours",
    "/shop", "/shop/gem-jewelry", "/shop/machines-equipment-materials",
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

test("GDI homepage presents all ecosystem areas and keeps Academy prominent", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: /explore the world of gems.*with a little more clarity/i })).toBeVisible();
  await expect(page.getByText(/one place to explore GDI's public platforms/i)).toBeVisible();
  await expect(page.getByRole("heading", { name: "Find your way in." })).toBeVisible();
  await expect(page.locator(".home-platform-card")).toHaveCount(6);
  await expect(page.locator('a.home-platform-card[href="/academy"]')).toContainText(/12 proposed course outlines/i);
  const shopPreview = page.locator('a.home-platform-card[href="/shop"]');
  await expect(shopPreview).toHaveCount(1);
  await expect(shopPreview).toContainText(/no products, stock, prices, orders, checkout or payment/i);
  await expect(page.locator(".home-partnership-banner")).toHaveAttribute("href", "/service-hub/international-partnership");

  const mainNavigation = page.getByRole("navigation", { name: "Main navigation" });
  for (const [label, href] of [["Home", "/"], ["Academy", "/academy"], ["Service Hub", "/service-hub"], ["Online Store", "/shop"], ["About", "/about"], ["Live", "/live"], ["Portfolio", "/portfolio"], ["Contact", "/#contact"]] as const) {
    await expect(mainNavigation.getByRole("link", { name: label, exact: true })).toHaveAttribute("href", href);
  }
  await expect(page.getByRole("banner").getByRole("link", { name: /GDI International Academy of Gem and Jewelry home/ })).toBeVisible();
  await expect(page.getByRole("link", { name: "About GDI", exact: true }).first()).toHaveAttribute("href", "/about");
  await expect(page.getByText("No. 265, Akkaravita, Gampaha, Sri Lanka.", { exact: true })).toBeVisible();
  await expect(page.getByText(/phone, email and other contact channels await verification/i)).toBeVisible();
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

test("desktop navigation dropdowns support keyboard access across the ecosystem", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  const navigation = page.getByRole("navigation", { name: "Main navigation" });
  const groups = [
    { label: "Academy", links: ["Overview", "Courses", "Job Opportunities", "Higher Education", "Government Opportunities", "Learning Library", "Registration"] },
    { label: "Service Hub", links: ["Overview", "International Partnership", "Global Events", "Global Tours"] },
    { label: "Online Store", links: ["Store Overview", "Gem & Jewelry Shop", "Machines, Equipment & Materials Shop"] },
  ];
  for (const group of groups) {
    const toggle = navigation.getByRole("button", { name: new RegExp(`${group.label} menu`) });
    await toggle.focus();
    await toggle.press("Enter");
    await expect(toggle).toHaveAttribute("aria-expanded", "true");
    for (const label of group.links) await expect(navigation.getByRole("link", { name: new RegExp(`^${label}`) })).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    await expect(toggle).toBeFocused();
  }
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

test("About page shows the ordered Board and Business Partners with review-safe content", async ({ page }) => {
  await page.goto("/about");
  await expect(page.getByRole("heading", { name: /an academy identity, presented with care/i })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Vision and mission" })).toBeVisible();
  await expect(page.getByText(/no owner-approved vision or mission statement was supplied/i)).toBeVisible();
  await expect(page.getByRole("heading", { name: "People and campus" })).toBeVisible();
  await expect(page.getByText(/selected leadership profiles are owner-supplied for review/i)).toBeVisible();

  const directors = page.locator(".leadership-profile-grid--directors .leadership-profile-card__body h3");
  await expect(page.getByRole("heading", { name: "Board of Directors" })).toBeVisible();
  await expect(directors).toHaveText([
    "M. A. S. Premasiri",
    "M. A. G. D. Premasiri",
    "H. L. Thilani Caldera",
  ]);
  await expect(page.getByText(/confirm name spelling, current appointment status, qualifications and corporate relationships/i)).toBeVisible();
  await expect(page.getByRole("heading", { name: "GDI Group companies", exact: true })).toHaveCount(3);
  await expect(page.locator('ul[aria-label="M. A. S. Premasiri associated GDI Group businesses"] li')).toHaveText([
    "GDI Sweet", "GDI Bakery", "GDI Royal Ride", "GDI Super Pvt Ltd",
  ]);
  await expect(page.locator('ul[aria-label="M. A. G. D. Premasiri associated GDI Group businesses"] li')).toHaveText([
    "GDI Royal Green Pvt Ltd", "GDI Royal Ride", "GDI International Academy of Gem and Jewelry", "GDI Globe Media",
  ]);
  await expect(page.locator('ul[aria-label="H. L. Thilani Caldera associated GDI Group businesses"] li')).toHaveText([
    "GDI Royal Green Pvt Ltd", "GDI Super Pvt Ltd", "GDI Royal Ride",
  ]);

  const partners = page.locator(".leadership-profile-grid--partners .leadership-profile-card__body h3");
  await expect(page.getByRole("heading", { name: "Business Partners" })).toBeVisible();
  await expect(partners).toHaveText(["Sathyajith Dharmapriya Buthpitiya", "S. Nilan"]);
  await expect(page.locator(".leadership-profile-grid--directors .leadership-profile-card")).toHaveCount(3);
  await expect(page.locator(".leadership-profile-grid--partners .leadership-profile-card")).toHaveCount(2);
  await expect(page.locator(".leadership-portrait__placeholder")).toHaveCount(0);

  const directorPortraits = page.locator(".leadership-profile-grid--directors .leadership-portrait__image");
  await expect(directorPortraits).toHaveCount(3);
  await expect(directorPortraits.nth(0)).toHaveAttribute("alt", "M. A. S. Premasiri, Managing Director of GDI Group.");
  await expect(directorPortraits.nth(0)).toHaveAttribute("src", /sunil-premasiri\.webp/);
  await expect(directorPortraits.nth(1)).toHaveAttribute("alt", "M. A. G. D. Premasiri, Director of GDI Group.");
  await expect(directorPortraits.nth(1)).toHaveAttribute("src", /gayan-dhanushka-premasiri\.webp/);
  await expect(directorPortraits.nth(2)).toHaveAttribute("alt", "H. L. Thilani Caldera, Director of GDI Group.");
  await expect(directorPortraits.nth(2)).toHaveAttribute("src", /lakmini-thilani-caldera\.webp/);
  const partnerPortraits = page.locator(".leadership-profile-grid--partners .leadership-portrait__image");
  await expect(partnerPortraits).toHaveCount(2);
  await expect(partnerPortraits.nth(0)).toHaveAttribute("alt", "Sathyajith Dharmapriya Buthpitiya, Business Partner and Senior Lecturer.");
  await expect(partnerPortraits.nth(0)).toHaveAttribute("src", /sathyajith-dharmapriya-buthpitiya\.webp/);
  await expect(partnerPortraits.nth(1)).toHaveAttribute("alt", "S. Nilan, Business Partner and Founder of CEYTEQ (Ceylon Technology).");
  await expect(partnerPortraits.nth(1)).toHaveAttribute("src", /s-m-s-nilan\.webp/);
  const partnerCards = page.locator(".leadership-profile-grid--partners .leadership-profile-card");
  await partnerCards.nth(0).locator(".business-partner-full-profile summary").click();
  await expect(partnerCards.nth(0).getByRole("heading", { name: "Academic and Professional Qualifications (as supplied)" })).toBeVisible();
  await expect(partnerCards.nth(0).getByText(/Honorary PhD — explicitly honorary; not an earned research doctorate/i)).toBeVisible();
  await expect(partnerCards.nth(0).getByRole("heading", { name: "Professional Expertise" })).toBeVisible();
  await expect(page.getByText(/not certification or endorsement claims/i)).toBeVisible();
  await expect(page.getByText(/no Google Partner or Meta Business Partner accreditation is implied/i)).toBeVisible();

  await partnerCards.nth(1).locator(".business-partner-full-profile summary").click();
  await expect(partnerCards.nth(1).getByRole("heading", { name: "Professional Biography" })).toBeVisible();
  await expect(partnerCards.nth(1).getByRole("heading", { name: "Areas of Professional Expertise" })).toBeVisible();
  await expect(partnerCards.nth(1).getByText(/Meta Digital Marketing & Ads/)).toBeVisible();
  await expect(partnerCards.nth(1).getByText(/over 15 years of industry experience/)).toBeVisible();

  const lecturerLinks = page.getByRole("link", { name: "View Main Lecturer profile" });
  await expect(lecturerLinks).toHaveCount(2);
  await expect(lecturerLinks.first()).toHaveAttribute("href", "/academy#main-lecturer");

  await expect(page.getByText(/the supplied PDF spells the locality.*Akarawita/i)).toBeVisible();
  await expect(page.locator(".about-review-card")).toHaveCount(4);
  await expect(page.locator('a[href^="mailto:"]')).toHaveCount(0);
  await expect(page.locator("form")).toHaveCount(0);

  await lecturerLinks.first().click();
  await expect(page).toHaveURL(/\/academy#main-lecturer$/);
  await expect(page.getByRole("heading", { name: "Main Lecturer", exact: true })).toBeVisible();
});

test("Academy features the shared Main Lecturer profile and leaves other lecturer slots empty", async ({ page }) => {
  await page.goto("/academy");
  await expect(page.getByRole("heading", { name: "Academic Team", exact: true })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Main Lecturer", exact: true })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Sathyajith Dharmapriya Buthpitiya", exact: true })).toBeVisible();
  await expect(page.locator("#main-lecturer .main-lecturer-card__title")).toHaveText("Senior Lecturer — Gem & Jewelry Education, Marketing and Vocational Education");
  const mainLecturerPortrait = page.locator("#main-lecturer .leadership-portrait__image");
  await expect(mainLecturerPortrait).toHaveCount(1);
  await expect(mainLecturerPortrait).toHaveAttribute("alt", "Sathyajith Dharmapriya Buthpitiya, Business Partner and Senior Lecturer.");
  await expect(mainLecturerPortrait).toHaveAttribute("src", /sathyajith-dharmapriya-buthpitiya\.webp/);
  await expect(page.locator("#main-lecturer .leadership-portrait__placeholder")).toHaveCount(0);
  await expect(page.getByRole("heading", { name: "Lecturers", exact: true })).toBeVisible();
  await expect(page.getByRole("heading", { name: "No additional lecturer profiles supplied" })).toBeVisible();

  await page.locator("#main-lecturer details summary").click();
  await expect(page.getByText(/Honorary PhD — explicitly honorary; not an earned research doctorate/i)).toBeVisible();
  await expect(page.getByText(/International professional training in Italy, South Korea, China and Malaysia/i).first()).toBeVisible();
  await expect(page.getByText(/current appointment status requires confirmation/i).first()).toBeVisible();
  await expect(page.locator("form")).toHaveCount(0);
});

test("leadership card grids present three directors, two partners and a featured lecturer responsively", async ({ page }) => {
  for (const [width, expectedDirectorColumns, expectedPartnerColumns, expectedLecturerColumns] of [
    [1440, 3, 2, 2],
    [375, 1, 1, 1],
  ] as const) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/about");
    const aboutState = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      directorColumns: getComputedStyle(document.querySelector(".leadership-profile-grid--directors")!).gridTemplateColumns.trim().split(" ").length,
      partnerColumns: getComputedStyle(document.querySelector(".leadership-profile-grid--partners")!).gridTemplateColumns.trim().split(" ").length,
    }));
    expect(aboutState.scrollWidth).toBeLessThanOrEqual(width);
    expect(aboutState.directorColumns).toBe(expectedDirectorColumns);
    expect(aboutState.partnerColumns).toBe(expectedPartnerColumns);

    await page.goto("/academy");
    const academyState = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      lecturerColumns: getComputedStyle(document.querySelector(".main-lecturer-card")!).gridTemplateColumns.trim().split(" ").length,
    }));
    expect(academyState.scrollWidth).toBeLessThanOrEqual(width);
    expect(academyState.lecturerColumns).toBe(expectedLecturerColumns);
  }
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

  await page.goto("/higher-education");
  await expect(page.getByRole("heading", { name: "Higher Education Pathways", exact: true })).toBeVisible();
  await expect(page.getByText(/the supplied guide does not document a higher-education award, accreditation, university affiliation, credit transfer or formal progression route/i)).toBeVisible();
  await expect(page.locator(".higher-education-facts__count strong")).toHaveText("12");

  await page.goto("/international-market");
  await expect(page.getByRole("heading", { name: /international market information/i })).toBeVisible();
  await expect(page.getByText(/no trade, export, valuation, brokerage, or booking service is offered/i)).toBeVisible();
});

test("public library, Service Hub, Store and portfolio remain safely informational", async ({ page }) => {
  await page.goto("/library");
  await expect(page.getByRole("heading", { name: /gdi academy library/i })).toBeVisible();
  await expect(page.getByText(/restricted publications and downloads are not available/i)).toBeVisible();

  await page.goto("/service-hub");
  await expect(page.getByRole("heading", { name: "Gem and Jewelry Service Hub", exact: true })).toBeVisible();
  await expect(page.getByText(/does not process service requests, applications, bookings, quotations, payments or reservations/i)).toBeVisible();
  await expect(page.getByRole("link", { name: /international partnership/i }).first()).toHaveAttribute("href", "/service-hub/international-partnership");
  await expect(page.getByRole("link", { name: /global events/i }).first()).toHaveAttribute("href", "/service-hub/global-events");
  await expect(page.getByRole("link", { name: /global tours/i }).first()).toHaveAttribute("href", "/service-hub/global-tours");
  await expect(page.locator("form")).toHaveCount(0);
  await expect(page.getByRole("button", { name: /request|book|submit/i })).toHaveCount(0);

  await page.goto("/service-hub/international-partnership");
  await expect(page.getByRole("heading", { name: "International Partnership", exact: true })).toBeVisible();
  await expect(page.getByText(/no institution, organization, signed agreement, exchange, benefit, return, funding arrangement or active partnership is represented as existing/i)).toBeVisible();

  await page.goto("/service-hub/global-events");
  await expect(page.getByRole("heading", { name: "Global Events", exact: true })).toBeVisible();
  await expect(page.getByRole("heading", { name: /no verified public event announcements are available/i })).toBeVisible();
  await expect(page.locator("form")).toHaveCount(0);

  await page.goto("/service-hub/global-tours");
  await expect(page.getByRole("heading", { name: "Global Tours", exact: true })).toBeVisible();
  await expect(page.getByText(/no tours or reservations are available/i)).toBeVisible();

  await page.goto("/shop");
  await expect(page.getByRole("heading", { name: "GDI Online Store", exact: true })).toBeVisible();
  await expect(page.locator(".shopfront-card")).toHaveCount(2);
  await expect(page.locator('.shopfront-card[href="/shop/gem-jewelry"]')).toContainText("Gem & Jewelry Shop");
  await expect(page.locator('.shopfront-card[href="/shop/machines-equipment-materials"]')).toContainText("Machines, Equipment & Materials Shop");
  await expect(page.getByText(/checkout, payment, order placement, shipping and returns are disabled/i)).toBeVisible();
  await expect(page.locator("form")).toHaveCount(0);
  await expect(page.getByRole("button", { name: /buy|checkout|order/i })).toHaveCount(0);

  for (const [route, title] of [["/shop/gem-jewelry", "Gem & Jewelry Shop"], ["/shop/machines-equipment-materials", "Machines, Equipment & Materials Shop"]] as const) {
    await page.goto(route);
    await expect(page.getByRole("heading", { name: title, exact: true })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Purchasing is unavailable" })).toBeVisible();
    await expect(page.locator(".shop-category-card")).toHaveCount(3);
    await expect(page.locator("form")).toHaveCount(0);
    await expect(page.getByRole("button", { name: /buy|checkout|order/i })).toHaveCount(0);
  }

  await page.goto("/portfolio");
  for (const category of ["Academy Activities", "Practical Training", "Gem and Jewelry Work", "Events and Exhibitions", "International Activities", "Projects", "Photo Gallery", "Video Gallery"]) {
    await expect(page.getByRole("heading", { name: category, exact: true })).toBeVisible();
  }
  await expect(page.locator(".portfolio-category")).toHaveCount(8);
  await expect(page.locator(".portfolio-media-card")).toHaveCount(0);
  await expect(page.locator(".portfolio-lightbox")).toBeAttached();
  await expect(page.getByText(/existing course images are explicitly illustrative/i)).toBeVisible();
  await expect(page.locator("form")).toHaveCount(0);

  await page.goto("/live");
  await expect(page.getByRole("heading", { name: "Live", exact: true })).toBeVisible();
  await expect(page.getByText(/this is not a real-time market feed/i)).toBeVisible();
  await expect(page.getByRole("heading", { name: /no verified public updates are published yet/i })).toBeVisible();
  await expect(page.getByRole("link", { name: /read the market information notice/i })).toHaveAttribute("href", "/international-market");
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

  for (const route of ["/", "/about", "/academy", "/courses", "/courses/gemmology-basic-level-1", "/academic", "/higher-education", "/international-market", "/service-hub", "/service-hub/international-partnership", "/service-hub/global-events", "/service-hub/global-tours", "/shop", "/shop/gem-jewelry", "/shop/machines-equipment-materials", "/live", "/portfolio"]) {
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

  test("mobile navigation expands submenus and closes after navigation", async ({ page }) => {
    await page.goto("/");
    const trigger = page.getByRole("button", { name: "Open navigation menu" });
    await trigger.click();
    const mobileNav = page.getByRole("navigation", { name: "Main navigation" });
    await expect(mobileNav).toBeVisible();
    await expect(page.getByRole("button", { name: "Close navigation menu" })).toHaveAttribute("aria-expanded", "true");

    await mobileNav.getByRole("button", { name: "Open Academy menu" }).click();
    await expect(mobileNav.getByRole("link", { name: /^Courses\b/ })).toBeVisible();
    await expect(mobileNav.getByRole("link", { name: /^Job Opportunities\b/ })).toBeVisible();
    await expect(mobileNav.getByRole("link", { name: /^Higher Education\b/ })).toBeVisible();
    await expect(mobileNav.getByRole("link", { name: /^Government Opportunities\b/ })).toBeVisible();
    await expect(mobileNav.getByRole("link", { name: /^Learning Library\b/ })).toBeVisible();
    await expect(mobileNav.getByRole("link", { name: /^Registration\b/ })).toBeVisible();

    await mobileNav.getByRole("button", { name: "Open Service Hub menu" }).click();
    await expect(mobileNav.getByRole("link", { name: /^International Partnership\b/ })).toBeVisible();
    await expect(mobileNav.getByRole("link", { name: /^Global Events\b/ })).toBeVisible();
    await expect(mobileNav.getByRole("link", { name: /^Global Tours\b/ })).toBeVisible();

    await mobileNav.getByRole("button", { name: "Open Online Store menu" }).click();
    await expect(mobileNav.getByRole("link", { name: /^Gem & Jewelry Shop\b/ })).toBeVisible();
    await expect(mobileNav.getByRole("link", { name: /^Machines, Equipment & Materials Shop\b/ })).toBeVisible();
    await expect(mobileNav.getByRole("link", { name: "Contact", exact: true })).toHaveAttribute("href", "/#contact");

    await mobileNav.getByRole("button", { name: "Open Academy menu" }).click();
    await mobileNav.getByRole("link", { name: /^Courses\b/ }).click();
    await expect(page).toHaveURL(/\/courses$/);
    await expect(page.getByRole("navigation", { name: "Main navigation" })).toBeHidden();
  });
});
