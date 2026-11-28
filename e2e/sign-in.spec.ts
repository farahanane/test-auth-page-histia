import { expect, test } from "@playwright/test";
import { formAlert, signIn, TEST_PASSWORD, useOwnRateLimitBucket } from "./helpers";

// REQ-11, 12, 13, 22, 23 against the real server and seeded database.

test.beforeEach(async ({ page }) => {
  await useOwnRateLimitBucket(page);
});

test("the account page is not reachable without a session", async ({ page }) => {
  await page.goto("/fr/account");
  await expect(page).toHaveURL(/\/fr\/login$/);
  await expect(page.getByText("Vous êtes connecté·e")).toHaveCount(0);
});

test("sign in, stay signed in, then sign out", async ({ page }) => {
  await page.goto("/fr/login");
  await signIn(page, "none@example.com");

  await expect(page).toHaveURL(/\/fr\/account$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Vous êtes connecté·e");
  await expect(page.getByText("none@example.com")).toBeVisible();

  await page.reload();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Vous êtes connecté·e");

  await page.goto("/fr/login");
  await expect(page).toHaveURL(/\/fr\/account$/);

  await page.getByRole("button", { name: "Se déconnecter" }).click();
  await expect(page).toHaveURL(/\/fr\/login$/);
  await page.goto("/fr/account");
  await expect(page).toHaveURL(/\/fr\/login$/);
});

test("wrong credentials are shown clearly", async ({ page }) => {
  await page.goto("/fr/login");
  await signIn(page, "none@example.com", "not-the-password");
  await expect(formAlert(page)).toHaveText("Adresse courriel ou mot de passe incorrect.");
  await expect(page).toHaveURL(/\/fr\/login$/);
});

test("too many attempts block the form with a countdown", async ({ page }) => {
  await page.goto("/fr/login");
  for (let attempt = 0; attempt < 4; attempt += 1) {
    await signIn(page, "none@example.com", `wrong-${attempt}`);
    await expect(formAlert(page)).toBeVisible();
  }
  await expect(formAlert(page)).toContainText("Trop de tentatives. Réessayez dans");
  await expect(page.getByRole("button", { name: "S'inscrire" })).toBeDisabled();
});

test("an account with 2FA moves on to the second step", async ({ page }) => {
  await page.goto("/fr/login");
  await signIn(page, "app@example.com");
  await expect(page).toHaveURL(/\/fr\/login\?step=verify&methods=totp$/);
});

test("the tabs switch between sign-in and sign-up without reloading", async ({ page }) => {
  await page.goto("/en/login");
  await page.evaluate(() => {
    document.documentElement.dataset.sameDocument = "yes";
  });
  await page.getByRole("tab", { name: "Sign up" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Welcome to Stolos!");
  await expect(page.getByLabel("Confirm password", { exact: true })).toBeVisible();
  await expect(page.locator("html")).toHaveAttribute("data-same-document", "yes");
});

test("sign up creates the account and signs it in", async ({ page }) => {
  const email = `e2e-${Date.now()}@example.com`;
  await page.goto("/fr/login");
  await page.getByRole("tab", { name: "Inscription" }).click();
  await page.getByLabel("Adresse courriel").fill(email);
  await page.getByLabel("Mot de passe", { exact: true }).fill(TEST_PASSWORD);
  await page.getByLabel("Confirmer le mot de passe", { exact: true }).fill(TEST_PASSWORD);
  await page.getByRole("button", { name: "Créer mon compte" }).click();

  await expect(page).toHaveURL(/\/fr\/account$/);
  await expect(page.getByText(email)).toBeVisible();
});

test("sign up with a used email shows it under the field", async ({ page }) => {
  await page.goto("/fr/login");
  await page.getByRole("tab", { name: "Inscription" }).click();
  await page.getByLabel("Adresse courriel").fill("none@example.com");
  await page.getByLabel("Mot de passe", { exact: true }).fill(TEST_PASSWORD);
  await page.getByLabel("Confirmer le mot de passe", { exact: true }).fill(TEST_PASSWORD);
  await page.getByRole("button", { name: "Créer mon compte" }).click();

  await expect(page.getByText("Un compte existe déjà avec cette adresse courriel.")).toBeVisible();
  await expect(page).toHaveURL(/\/fr\/login$/);
});
