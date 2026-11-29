import { act, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ComponentProps } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getCooldownStore } from "../lib/browser-cooldown-store";
import { readPendingResetEmail, savePendingResetEmail } from "../lib/pending-reset-email";
import { authClientMock, failWith, okResult } from "../testing/auth-client-mock";
import { passwordResetText } from "../testing/password-reset-text";
import { renderWithQuery } from "../testing/render-with-query";
import { ForgotPasswordFlow } from "./forgot-password-flow";

vi.mock("@/lib/auth-client", async () => (await import("../testing/auth-client-mock")).authClientModule());

const router = vi.hoisted(() => ({ replace: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => router }));

const renderFlow = (props: Partial<ComponentProps<typeof ForgotPasswordFlow>> = {}) =>
  renderWithQuery(
    <ForgotPasswordFlow
      text={passwordResetText}
      sent={false}
      loginHref="/fr/login"
      forgotPasswordHref="/fr/forgot-password"
      resetPasswordHref="/fr/reset-password"
      resendCooldownSeconds={30}
      {...props}
    />,
  );

beforeEach(() => {
  vi.resetAllMocks();
  localStorage.clear();
  sessionStorage.clear();
});

afterEach(() => {
  vi.useRealTimers();
});

describe("ForgotPasswordFlow — request", () => {
  it("shows the Figma form with a way back to sign-in", () => {
    renderFlow();
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Mot de passe oublié ?");
    expect(screen.getByLabelText("Adresse courriel")).toHaveAttribute("type", "email");
    expect(screen.getByRole("button", { name: "Envoyer le lien" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Retour à la connexion" })).toHaveAttribute("href", "/fr/login");
  });

  it("validates the email before calling the server", async () => {
    const user = userEvent.setup();
    renderFlow();
    await user.type(screen.getByLabelText("Adresse courriel"), "nope");
    await user.click(screen.getByRole("button", { name: "Envoyer le lien" }));
    expect(screen.getByText("Adresse courriel invalide.")).toBeInTheDocument();
    expect(authClientMock.requestPasswordReset).not.toHaveBeenCalled();
  });

  it("asks for a link to the reset page, then shows the confirmation screen", async () => {
    authClientMock.requestPasswordReset.mockResolvedValue(okResult);
    const user = userEvent.setup();
    renderFlow();
    await user.type(screen.getByLabelText("Adresse courriel"), " jane@example.com ");
    await user.click(screen.getByRole("button", { name: "Envoyer le lien" }));

    expect(authClientMock.requestPasswordReset).toHaveBeenCalledWith(
      expect.objectContaining({ email: "jane@example.com", redirectTo: "/fr/reset-password" }),
    );
    await waitFor(() => expect(router.replace).toHaveBeenCalledWith("?sent=1"));
    expect(readPendingResetEmail()).toBe("jane@example.com");
    expect(getCooldownStore().getRemainingSeconds("password-reset")).toBe(30);
  });

  it("blocks the form with a countdown when the server asks to wait", async () => {
    authClientMock.requestPasswordReset.mockImplementation(failWith({ status: 429 }, { "X-Retry-After": "12" }));
    const user = userEvent.setup();
    renderFlow();
    await user.type(screen.getByLabelText("Adresse courriel"), "jane@example.com");
    await user.click(screen.getByRole("button", { name: "Envoyer le lien" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Réessayez dans 12 s.");
    expect(screen.getByRole("button", { name: "Envoyer le lien" })).toBeDisabled();
    expect(router.replace).not.toHaveBeenCalled();
  });

  it("shows a generic error when the request fails", async () => {
    authClientMock.requestPasswordReset.mockImplementation(failWith({ status: 500 }));
    const user = userEvent.setup();
    renderFlow();
    await user.type(screen.getByLabelText("Adresse courriel"), "jane@example.com");
    await user.click(screen.getByRole("button", { name: "Envoyer le lien" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Une erreur est survenue.");
  });
});

describe("ForgotPasswordFlow — check your inbox", () => {
  it("shows a neutral confirmation, whether the account exists or not", () => {
    renderFlow({ sent: true });
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Vérifiez votre boîte courriel");
    expect(screen.getByText(passwordResetText.sent.description)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Retour à la connexion" })).toHaveAttribute("href", "/fr/login");
  });

  it("keeps the resend countdown after a reload", () => {
    vi.useFakeTimers({ toFake: ["Date", "setInterval", "clearInterval"] });
    getCooldownStore().start("password-reset", 30);
    vi.advanceTimersByTime(9_000);
    renderFlow({ sent: true });
    const resend = screen.getByRole("button", { name: /Renvoyer le lien/ });
    expect(resend).toBeDisabled();
    expect(resend).toHaveTextContent("(21s)");

    act(() => vi.advanceTimersByTime(21_000));
    expect(resend).toBeEnabled();
  });

  it("sends a new link to the saved address and restarts the countdown", async () => {
    savePendingResetEmail("jane@example.com");
    authClientMock.requestPasswordReset.mockResolvedValue(okResult);
    const user = userEvent.setup();
    renderFlow({ sent: true });
    await user.click(screen.getByRole("button", { name: "Renvoyer le lien" }));

    expect(authClientMock.requestPasswordReset).toHaveBeenCalledWith(
      expect.objectContaining({ email: "jane@example.com", redirectTo: "/fr/reset-password" }),
    );
    expect(await screen.findByRole("status")).toHaveTextContent(passwordResetText.sent.resent);
    expect(screen.getByRole("button", { name: /Renvoyer le lien/ })).toBeDisabled();
  });

  it("goes back to the form when the address is no longer known", async () => {
    const user = userEvent.setup();
    renderFlow({ sent: true });
    await user.click(screen.getByRole("button", { name: "Renvoyer le lien" }));
    expect(router.replace).toHaveBeenCalledWith("/fr/forgot-password");
    expect(authClientMock.requestPasswordReset).not.toHaveBeenCalled();
  });
});
