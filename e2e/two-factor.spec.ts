import { expect, test } from "@playwright/test";
import { enterCode, formAlert, readCodes, signIn, useOwnRateLimitBucket } from "./helpers";

// REQ-13 to REQ-18 against the real server; codes are read from the provided /code helper.

test.beforeEach(async ({ page }) => {
  await useOwnRateLimitBucket(page);
});

const expectSignedIn = async (page: import("@playwright/test").Page, email: string) => {
  await expect(page).toHaveURL(/\/fr\/account$/);
  await expect(page.getByText(email)).toBeVisible();
};

test("app only: the app code signs in as soon as six digits are typed", async ({ page, context }) => {
  await page.goto("/fr/login");
  await signIn(page, "app@example.com");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Confirmez votre identité");
  await expect(page.getByRole("button", { name: /courriel|Renvoyer/ })).toHaveCount(0);

  const { appCode } = await readCodes(context, "app@example.com");
  await enterCode(page, appCode ?? "");
  await expectSignedIn(page, "app@example.com");
});

test("a wrong code is shown and the boxes are cleared", async ({ page }) => {
  await page.goto("/fr/login");
  await signIn(page, "app@example.com");
  await enterCode(page, "000000");
  await expect(page.getByRole("main").getByRole("alert")).toHaveText("Ce code est invalide ou a expiré.");
  await expect(page.getByLabel("Chiffre 1 sur 6")).toHaveValue("");
  await expect(page.getByLabel("Chiffre 1 sur 6")).toBeFocused();
});

test("a pasted code is spread over the six boxes from any box", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/fr/login");
  await signIn(page, "app@example.com");
  await expect(page.getByLabel("Chiffre 4 sur 6")).toBeVisible();

  const { appCode } = await readCodes(context, "app@example.com");
  await page.evaluate((code) => navigator.clipboard.writeText(code), appCode ?? "");
  await page.getByLabel("Chiffre 4 sur 6").click();
  await page.keyboard.press("ControlOrMeta+V");
  await expectSignedIn(page, "app@example.com");
});

test("email only: a code is sent on arrival, the countdown survives a reload", async ({ page, context }) => {
  await page.goto("/fr/login");
  await signIn(page, "email@example.com");
  await expect(page.getByRole("status")).toHaveText("Un code a été envoyé à l'adresse courriel de votre compte.");
  const resend = page.getByRole("button", { name: /Renvoyer un code/ });
  await expect(resend).toBeDisabled();
  await expect(resend).toContainText(/\(\d+s\)/);

  const sent = await readCodes(context, "email@example.com");
  await page.reload();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Confirmez votre identité");
  await expect(resend).toBeDisabled();
  await expect(resend).toContainText(/\(\d+s\)/);
  // No new code on reload during the cooldown: the one already sent still works.
  expect((await readCodes(context, "email@example.com")).emailCode).toBe(sent.emailCode);

  await enterCode(page, sent.emailCode ?? "");
  await expectSignedIn(page, "email@example.com");
});

test("app + email: a code requested by email signs in from the same boxes", async ({ page, context }) => {
  await page.goto("/fr/login");
  await signIn(page, "both@example.com");
  await page.getByRole("button", { name: "Envoyer un code par courriel" }).click();
  await expect(page.getByRole("status")).toBeVisible();
  await expect(page).toHaveURL(/emailCode=sent/);

  const { emailCode } = await readCodes(context, "both@example.com");
  await enterCode(page, emailCode ?? "");
  await expectSignedIn(page, "both@example.com");
});

test("a recovery code works once, and the user can go back to the code", async ({ page, context, browser }) => {
  await page.goto("/fr/login");
  await signIn(page, "app@example.com");
  await page.getByRole("button", { name: "Utiliser un code de récupération" }).click();
  await page.getByRole("button", { name: "Utiliser un code de vérification" }).click();
  await expect(page.getByRole("group", { name: "Code de vérification" })).toBeVisible();

  const [recoveryCode] = (await readCodes(context, "app@example.com")).recoveryCodes;
  await page.getByRole("button", { name: "Utiliser un code de récupération" }).click();
  await page.getByLabel("Code de récupération", { exact: true }).fill(recoveryCode ?? "");
  await page.getByRole("button", { name: "Valider et se connecter" }).click();
  await expectSignedIn(page, "app@example.com");

  const secondContext = await browser.newContext();
  const second = await secondContext.newPage();
  await useOwnRateLimitBucket(second);
  await second.goto("/fr/login");
  await signIn(second, "app@example.com");
  await second.getByRole("button", { name: "Utiliser un code de récupération" }).click();
  await second.getByLabel("Code de récupération", { exact: true }).fill(recoveryCode ?? "");
  await second.getByRole("button", { name: "Valider et se connecter" }).click();
  await expect(second.getByText("Ce code de récupération est invalide ou a déjà été utilisé.")).toBeVisible();
  await secondContext.close();
});

test("a stale second step sends the user back to sign-in with an explanation", async ({ page }) => {
  await page.goto("/fr/login?step=verify&methods=totp");
  await enterCode(page, "123456");
  await expect(page).toHaveURL(/\/fr\/login$/);
  await expect(formAlert(page)).toHaveText("Votre tentative de connexion a expiré. Connectez-vous à nouveau.");
});
