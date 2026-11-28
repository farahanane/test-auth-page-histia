import type { Page } from "@playwright/test";

export const TEST_PASSWORD = "Stolos-Test-2026";

let bucket = 0;

/**
 * Better-Auth rate-limits sign-in per client IP (3 attempts / 10 s), read from `X-Forwarded-For`.
 * Giving each test its own address keeps tests independent of each other's attempts.
 */
export const useOwnRateLimitBucket = async (page: Page) => {
  bucket += 1;
  const suffix = (Date.now() % 250) + 1;
  await page.context().setExtraHTTPHeaders({ "x-forwarded-for": `10.${process.pid % 250}.${bucket % 250}.${suffix}` });
};

/** Alerts of the page content; Next's route announcer is also a (hidden) `role="alert"`, outside `main`. */
export const formAlert = (page: Page) => page.getByRole("main").getByRole("alert");

export const signIn = async (page: Page, email: string, password = TEST_PASSWORD) => {
  await page.getByLabel("Adresse courriel").fill(email);
  await page.getByLabel("Mot de passe", { exact: true }).fill(password);
  await page.getByRole("button", { name: "S'inscrire" }).click();
};
