import { describe, expect, it } from "vitest";
import {
  HOME_PROMOTIONS,
  PARTNERSHIP_PROMOTION,
  PARTNERSHIP_MODELS,
  PORTFOLIO_CATEGORIES,
  PUBLIC_EVENT_ANNOUNCEMENTS,
  SHOP_FRONTS,
  SHOP_PRODUCTS,
  TOUR_DISCUSSION_THEMES,
  VERIFIED_PUBLIC_UPDATES,
} from "./public-content";

describe("GDI public ecosystem content", () => {
  it("links every homepage promotion to a unique working public area", () => {
    expect(HOME_PROMOTIONS.map((promotion) => promotion.title)).toEqual([
      "Academy", "Service Hub", "Online Store", "Live", "Portfolio", "About GDI",
    ]);
    expect(new Set(HOME_PROMOTIONS.map((promotion) => promotion.href)).size).toBe(HOME_PROMOTIONS.length);
    expect(PARTNERSHIP_PROMOTION.href).toBe("/service-hub/international-partnership");
  });

  it("provides separate shop sections but no invented products or purchasing data", () => {
    expect(SHOP_FRONTS.map((front) => front.href)).toEqual([
      "/shop/gem-jewelry",
      "/shop/machines-equipment-materials",
    ]);
    expect(SHOP_FRONTS.every((front) => front.categories.length > 0)).toBe(true);
    expect(SHOP_PRODUCTS).toEqual([]);
  });

  it("keeps events, live updates and portfolio media empty until verified approval", () => {
    expect(PUBLIC_EVENT_ANNOUNCEMENTS).toEqual([]);
    expect(VERIFIED_PUBLIC_UPDATES).toEqual([]);
    expect(PORTFOLIO_CATEGORIES.map((category) => category.title)).toEqual([
      "Academy Activities",
      "Practical Training",
      "Gem and Jewelry Work",
      "Events and Exhibitions",
      "International Activities",
      "Projects",
      "Photo Gallery",
      "Video Gallery",
    ]);
    expect(PORTFOLIO_CATEGORIES.every((category) => category.media.length === 0)).toBe(true);
  });

  it("keeps partnership frameworks and tour themes informational", () => {
    expect(PARTNERSHIP_MODELS).toHaveLength(3);
    expect(PARTNERSHIP_MODELS.every((model) => model.note.length > 0)).toBe(true);
    expect(TOUR_DISCUSSION_THEMES).toHaveLength(3);
  });
});
