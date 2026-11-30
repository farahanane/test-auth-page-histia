import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { authClientMock, signedInResult } from "../testing/auth-client-mock";
import { loginText } from "../testing/login-text";
import { renderWithQuery } from "../testing/render-with-query";
import type { FormNotice } from "./form-alert";
import { LoginCard } from "./login-card";

vi.mock("@/lib/auth-client", async () => (await import("../testing/auth-client-mock")).authClientModule());

const renderCard = (notice?: FormNotice) => {
  const handlers = { onSignedIn: vi.fn(), onTwoFactorRequired: vi.fn() };
  renderWithQuery(
    <LoginCard text={loginText} forgotPasswordHref="/fr/forgot-password" notice={notice} {...handlers} />,
  );
  return handlers;
};

const signIn = async (user: ReturnType<typeof userEvent.setup>, email: string) => {
  await user.type(screen.getByLabelText("Adresse courriel"), email);
  await user.type(screen.getByLabelText("Mot de passe"), "Stolos-Test-2026");
  await user.click(screen.getByRole("button", { name: "S'inscrire" }));
};

beforeEach(() => {
  vi.resetAllMocks();
  localStorage.clear();
});

describe("LoginCard", () => {
  it("opens on the sign-in tab", () => {
    renderCard();
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Ravi de vous revoir sur Stolos !");
    expect(screen.getByRole("tab", { name: "Connexion" })).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("tabpanel", { name: "Connexion" })).toBeVisible();
    expect(screen.queryByLabelText("Confirmez le mot de passe")).not.toBeInTheDocument();
  });

  it("switches to sign-up without navigating", async () => {
    const user = userEvent.setup();
    renderCard();
    await user.click(screen.getByRole("tab", { name: "Inscription" }));

    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Bienvenue sur Stolos !");
    expect(screen.getByRole("tab", { name: "Inscription" })).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("tab", { name: "Connexion" })).toHaveAttribute("aria-selected", "false");
    expect(screen.getByRole("tabpanel", { name: "Inscription" })).toBeVisible();
    expect(screen.getByLabelText("Confirmez le mot de passe")).toBeInTheDocument();
  });

  it("moves between tabs with the arrow keys", async () => {
    const user = userEvent.setup();
    renderCard();
    await user.click(screen.getByRole("tab", { name: "Connexion" }));
    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("tab", { name: "Inscription" })).toHaveFocus();
    expect(screen.getByRole("tab", { name: "Inscription" })).toHaveAttribute("aria-selected", "true");

    await user.keyboard("{ArrowLeft}");
    expect(screen.getByRole("tab", { name: "Connexion" })).toHaveFocus();
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Ravi de vous revoir sur Stolos !");
  });

  it("keeps only the active tab in the tab order", () => {
    renderCard();
    expect(screen.getByRole("tab", { name: "Connexion" })).toHaveAttribute("tabindex", "0");
    expect(screen.getByRole("tab", { name: "Inscription" })).toHaveAttribute("tabindex", "-1");
  });

  it("reports a completed sign-in", async () => {
    authClientMock.signInEmail.mockResolvedValue(signedInResult);
    const user = userEvent.setup();
    const { onSignedIn } = renderCard();
    await signIn(user, "none@example.com");
    expect(onSignedIn).toHaveBeenCalledOnce();
  });

  it("hands over to the second step when the account has 2FA", async () => {
    authClientMock.signInEmail.mockResolvedValue({
      data: { twoFactorRedirect: true, twoFactorMethods: ["totp"] },
      error: null,
    });
    const user = userEvent.setup();
    const { onTwoFactorRequired } = renderCard();
    await signIn(user, "app@example.com");
    expect(onTwoFactorRequired).toHaveBeenCalledWith(["totp"]);
  });

  it("shows a notice from the second step until the next attempt", async () => {
    authClientMock.signInEmail.mockImplementation(async () => new Promise(() => {}));
    const user = userEvent.setup();
    renderCard({ message: "Votre tentative de connexion a expiré. Connectez-vous à nouveau.", tone: "error" });
    expect(screen.getByRole("alert")).toHaveTextContent("Votre tentative de connexion a expiré.");
    await signIn(user, "app@example.com");
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("reports a completed sign-up as signed in", async () => {
    authClientMock.signUpEmail.mockResolvedValue(signedInResult);
    const user = userEvent.setup();
    const { onSignedIn } = renderCard();
    await user.click(screen.getByRole("tab", { name: "Inscription" }));
    await user.type(screen.getByLabelText("Adresse courriel"), "new@example.com");
    await user.type(screen.getByLabelText("Mot de passe"), "long-enough");
    await user.type(screen.getByLabelText("Confirmez le mot de passe"), "long-enough");
    await user.click(screen.getByRole("button", { name: "Créer mon compte" }));
    expect(onSignedIn).toHaveBeenCalledOnce();
  });

  it("shows the legal links", () => {
    renderCard();
    const legal = screen.getByRole("navigation", { name: "Informations légales" });
    expect(legal).toContainElement(screen.getByRole("link", { name: "Conditions d'utilisation" }));
    expect(legal).toContainElement(screen.getByRole("link", { name: "Politique de confidentialité" }));
  });
});
