import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { authClientMock, failWith, okResult } from "../testing/auth-client-mock";
import { passwordResetText } from "../testing/password-reset-text";
import { renderWithQuery } from "../testing/render-with-query";
import { ResetPasswordCard } from "./reset-password-card";

vi.mock("@/lib/auth-client", async () => (await import("../testing/auth-client-mock")).authClientModule());

const router = vi.hoisted(() => ({ replace: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => router }));

const renderCard = (token: string | null = "tok123") =>
  renderWithQuery(
    <ResetPasswordCard
      text={passwordResetText}
      token={token}
      loginHref="/fr/login"
      forgotPasswordHref="/fr/forgot-password"
    />,
  );

const submit = async (user: ReturnType<typeof userEvent.setup>, password: string, confirmation = password) => {
  await user.type(screen.getByLabelText("Nouveau mot de passe"), password);
  await user.type(screen.getByLabelText("Confirmer le mot de passe"), confirmation);
  await user.click(screen.getByRole("button", { name: "Enregistrer le mot de passe" }));
};

const expectInvalidLinkScreen = () => {
  expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Lien invalide ou expiré");
  expect(screen.getByRole("link", { name: "Demander un nouveau lien" })).toHaveAttribute(
    "href",
    "/fr/forgot-password",
  );
  expect(screen.queryByLabelText("Nouveau mot de passe")).not.toBeInTheDocument();
};

beforeEach(() => {
  vi.resetAllMocks();
});

describe("ResetPasswordCard", () => {
  it("asks for the new password twice", () => {
    renderCard();
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Créez un nouveau mot de passe");
    expect(screen.getByLabelText("Nouveau mot de passe")).toHaveAttribute("autocomplete", "new-password");
    expect(screen.getByRole("link", { name: "Retour à la connexion" })).toHaveAttribute("href", "/fr/login");
  });

  it("explains an invalid, expired or used link on arrival", () => {
    renderCard(null);
    expectInvalidLinkScreen();
  });

  it("checks the password rules before calling the server", async () => {
    const user = userEvent.setup();
    renderCard();
    await submit(user, "short");
    expect(screen.getByText("8 caractères minimum.")).toBeInTheDocument();
    await submit(user, "-long-enough", "different");
    expect(screen.getByText("Les mots de passe ne correspondent pas.")).toBeInTheDocument();
    expect(authClientMock.resetPassword).not.toHaveBeenCalled();
  });

  it("saves the password and sends the user to sign-in with a confirmation", async () => {
    authClientMock.resetPassword.mockResolvedValue(okResult);
    const user = userEvent.setup();
    renderCard();
    await submit(user, "a-new-password");
    expect(authClientMock.resetPassword).toHaveBeenCalledWith(
      expect.objectContaining({ newPassword: "a-new-password", token: "tok123" }),
    );
    await waitFor(() => expect(router.replace).toHaveBeenCalledWith("/fr/login?reset=done"));
  });

  it("explains a link that expired or was used while the page was open", async () => {
    authClientMock.resetPassword.mockImplementation(failWith({ status: 400, code: "INVALID_TOKEN" }));
    const user = userEvent.setup();
    renderCard();
    await submit(user, "a-new-password");
    await waitFor(expectInvalidLinkScreen);
    expect(router.replace).not.toHaveBeenCalled();
  });

  it("shows other errors without leaving the form", async () => {
    authClientMock.resetPassword.mockImplementation(failWith({ status: 500 }));
    const user = userEvent.setup();
    renderCard();
    await submit(user, "a-new-password");
    expect(await screen.findByRole("alert")).toHaveTextContent("Une erreur est survenue.");
    expect(screen.getByLabelText("Nouveau mot de passe")).toBeInTheDocument();
  });
});
