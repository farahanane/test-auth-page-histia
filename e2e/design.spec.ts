import { expect, type Locator, test } from "@playwright/test";
import { formAlert, signIn, useOwnRateLimitBucket } from "./helpers";

// REQ-2 (Figma) and REQ-25 (1920×1080, 1400×900): checks that styling decisions really reach the page.

test.beforeEach(async ({ page }) => {
  await useOwnRateLimitBucket(page);
});

const fontSize = (locator: Locator) => locator.evaluate((element) => getComputedStyle(element).fontSize);

// The project's custom sizes (`text-l`, `text-s`, `text-sx`…) used to be silently dropped by `cn()`.
test("the design font sizes reach the tabs, the form alert and the code boxes", async ({ page }) => {
  await page.goto("/fr/login");
  expect(await fontSize(page.getByRole("tab", { name: "Connexion" }))).toBe("16px");

  await signIn(page, "none@example.com", "not-the-password");
  await expect(formAlert(page)).toBeVisible();
  expect(await fontSize(formAlert(page))).toBe("14px");

  await signIn(page, "app@example.com");
  const firstBox = page.getByLabel("Chiffre 1 sur 6");
  await expect(firstBox).toBeVisible();
  expect(await fontSize(firstBox)).toBe("32px");
});

// REQ-25 in a real browser: a 1920×1080 or 1400×900 screen leaves a smaller window once toolbars and the taskbar
// are drawn (ASSUME: resolution = screen). The layout scales down with the window height instead of scrolling.
for (const viewport of [
  { width: 1920, height: 950 },
  { width: 1400, height: 770 },
]) {
  test(`in a ${viewport.width}×${viewport.height} browser window, sign-in and sign-up fit without scrolling`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await page.goto("/fr/login");
    const pageHeight = () => page.evaluate(() => document.documentElement.scrollHeight);
    expect(await pageHeight()).toBeLessThanOrEqual(viewport.height);
    await page.getByRole("tab", { name: "Inscription" }).click();
    await expect(page.getByLabel("Confirmez le mot de passe", { exact: true })).toBeVisible();
    expect(await pageHeight()).toBeLessThanOrEqual(viewport.height);
  });
}

test("at 1400×900 a sign-up showing three errors can still be completed by scrolling", async ({ page }) => {
  await page.setViewportSize({ width: 1400, height: 900 });
  await page.goto("/fr/login");
  await page.getByRole("tab", { name: "Inscription" }).click();
  await page.getByRole("button", { name: "Créer mon compte" }).click();
  await expect(page.getByRole("main").getByRole("alert")).toHaveCount(3);

  const legalLinks = page.getByRole("navigation", { name: "Informations légales" });
  await legalLinks.scrollIntoViewIfNeeded();
  await expect(legalLinks).toBeInViewport();
  await expect(page.getByRole("button", { name: "Créer mon compte" })).toBeInViewport();
  await expect(page.getByRole("img", { name: "Stolos" })).toBeVisible();
});
