import { expect, type Locator, type Page, test } from "@playwright/test";

// REQ-30–32: company cards served by /api/companies, labels translated by the app. REQ-25: both resolutions.

const background = (page: Page) => page.locator("[data-auth-background]");
const cards = (page: Page) => page.locator("[data-side]");

test("the companies API answers in the requested language and refuses other locales", async ({ request }) => {
  const french = await request.get("/api/companies?locale=fr");
  const english = await request.get("/api/companies?locale=en");
  expect(french.status()).toBe(200);
  expect(english.status()).toBe(200);

  const [frenchBody, englishBody] = [await french.json(), await english.json()];
  expect(frenchBody.companies.length).toBeGreaterThan(0);
  expect(englishBody.companies[0].name).toBe(frenchBody.companies[0].name);
  expect(englishBody.companies[0].description).not.toBe(frenchBody.companies[0].description);

  expect((await request.get("/api/companies?locale=de")).status()).toBe(400);
});

test("the background shows the cards with French sectors and badges", async ({ page }) => {
  await page.goto("/fr/login");
  await expect(cards(page)).toHaveCount(8);
  await expect(background(page).getByText("Fermée").first()).toBeVisible();
  await expect(background(page).getByText("Vendue")).toBeVisible();
  await expect(background(page).getByText("Santé").first()).toBeVisible();
});

test("the background shows the cards with English sectors and badges", async ({ page }) => {
  await page.goto("/en/login");
  await expect(cards(page)).toHaveCount(8);
  await expect(background(page).getByText("Closed").first()).toBeVisible();
  await expect(background(page).getByText("Sold")).toBeVisible();
  await expect(background(page).getByText("Healthcare").first()).toBeVisible();
});

test("the cards are decorative: screen readers do not see them", async ({ page }) => {
  await page.goto("/fr/login");
  await expect(cards(page)).toHaveCount(8);
  await expect(page.getByRole("article")).toHaveCount(0);
});

const overlaps = async (first: Locator, second: Locator) => {
  const [a, b] = [await first.boundingBox(), await second.boundingBox()];
  if (!a || !b) throw new Error("element not rendered");
  return a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;
};

for (const viewport of [
  { width: 1920, height: 1080 },
  { width: 1400, height: 900 },
]) {
  test(`at ${viewport.width}×${viewport.height} the cards leave the logo and the form free`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto("/fr/login");
    await expect(cards(page)).toHaveCount(8);

    const form = page.getByRole("region", { name: "Ravi de vous revoir sur Stolos !" });
    const logo = page.getByRole("img", { name: "Stolos" });
    for (const card of await cards(page).all()) {
      expect(await overlaps(card, form)).toBe(false);
      expect(await overlaps(card, logo)).toBe(false);
    }
  });
}
