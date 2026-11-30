import { expect, type Page, test } from "@playwright/test";
import { formAlert, signIn, TEST_PASSWORD, useOwnRateLimitBucket } from "./helpers";

// REQ-15, 19, 20, 21 against the real server. Each run uses a fresh account so the seeded passwords never change.

test.beforeEach(async ({ page }) => {
  await useOwnRateLimitBucket(page);
});

/** Creates an account through the API (sign-up opens a session, which is dropped right away). */
const createAccount = async (page: Page) => {
  const email = `reset-${Date.now()}@example.com`;
  const response = await page.request.post("/api/auth/sign-up/email", {
    data: { email, password: TEST_PASSWORD, name: "reset" },
  });
  expect(response.ok()).toBe(true);
  await page.context().clearCookies();
  return email;
};

const requestLink = async (page: Page, email: string) => {
  await page.goto("/fr/forgot-password");
  await page.getByLabel("Adresse courriel").fill(email);
  await page.getByRole("button", { name: "Envoyer le lien" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Vérifiez votre boîte courriel");
};

test("forgot password → email → new password → sign in; the used link is refused", async ({ page }) => {
  const email = await createAccount(page);
  await page.goto("/fr/login");
  await page.getByRole("link", { name: "Mot de passe oublié ?" }).click();
  await expect(page).toHaveURL(/\/fr\/forgot-password$/);
  await requestLink(page, email);

  const resend = page.getByRole("button", { name: /Renvoyer le lien/ });
  await expect(resend).toBeDisabled();
  await expect(resend).toContainText(/\(\d+s\)/);
  await page.reload();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Vérifiez votre boîte courriel");
  await expect(resend).toBeDisabled();

  await page.goto(`/email?to=${encodeURIComponent(email)}`);
  await expect(page.getByRole("heading", { name: "Réinitialisez votre mot de passe" })).toBeVisible();
  const link = await page.getByRole("link", { name: "Choisir un nouveau mot de passe" }).getAttribute("href");
  await page.getByRole("link", { name: "Choisir un nouveau mot de passe" }).click();

  await expect(page).toHaveURL(/\/fr\/reset-password\?token=/);
  await page.getByLabel("Nouveau mot de passe", { exact: true }).fill("Another-Pass-2026");
  await page.getByLabel("Confirmez le mot de passe", { exact: true }).fill("Another-Pass-2026");
  await page.getByRole("button", { name: "Enregistrer le mot de passe" }).click();

  await expect(page).toHaveURL(/\/fr\/login\?reset=done$/);
  await expect(page.getByRole("main").getByRole("status")).toHaveText(
    "Votre mot de passe a été modifié. Connectez-vous avec le nouveau.",
  );
  await signIn(page, email, "Another-Pass-2026");
  await expect(page).toHaveURL(/\/fr\/account$/);

  await page.context().clearCookies();
  await page.goto(link ?? "");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Ce lien ne fonctionne plus");
  await expect(page.getByRole("link", { name: "Demander un nouveau lien" })).toHaveAttribute(
    "href",
    "/fr/forgot-password",
  );
});

test("an unknown address gets the same confirmation", async ({ page }) => {
  await requestLink(page, `nobody-${Date.now()}@example.com`);
  await expect(page).toHaveURL(/\/fr\/forgot-password\?sent=1$/);
});

test("a link refused while the page is open is explained", async ({ page }) => {
  await page.goto("/fr/reset-password?token=not-a-real-token");
  await page.getByLabel("Nouveau mot de passe", { exact: true }).fill("Another-Pass-2026");
  await page.getByLabel("Confirmez le mot de passe", { exact: true }).fill("Another-Pass-2026");
  await page.getByRole("button", { name: "Enregistrer le mot de passe" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Ce lien ne fonctionne plus");
  await expect(formAlert(page)).toHaveCount(0);
});

test("the reset page without a token explains the link is dead", async ({ page }) => {
  await page.goto("/en/reset-password");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("This link no longer works");
});

test("/email shows an empty state when no email was sent to the address", async ({ page }) => {
  await page.goto(`/email?to=${encodeURIComponent(`never-${Date.now()}@example.com`)}`);
  await expect(page.getByRole("heading", { name: "Aucun courriel de réinitialisation" })).toBeVisible();
});

test("the forgot-password page exists in English", async ({ page }) => {
  await page.goto("/en/forgot-password");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Forgot your password?");
});
