import type { BrowserContext, Page } from "@playwright/test";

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

export interface AccountCodes {
  appCode: string | null;
  emailCode: string | null;
  recoveryCodes: string[];
}

const sixDigits = (text: string) => text.match(/\d{6}/)?.[0] ?? null;

/** Reads the provided `/code` helper (it stands in for the mailbox and the authenticator app). */
export const readCodes = async (context: BrowserContext, email: string): Promise<AccountCodes> => {
  const page = await context.newPage();
  await page.goto("/code");
  const row = page.locator("tr", { has: page.locator("td:first-child", { hasText: email }) });
  const cells = row.locator("td");
  const codes = {
    appCode: sixDigits(await cells.nth(1).innerText()),
    emailCode: sixDigits(await cells.nth(2).innerText()),
    recoveryCodes: (await row.locator("details div").allTextContents()).map((code) => code.trim()),
  };
  await page.close();
  return codes;
};

export const enterCode = async (page: Page, code: string) => {
  await page.getByLabel(/^(Chiffre|Digit) 1 /).click();
  await page.keyboard.type(code);
};
