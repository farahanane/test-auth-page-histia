import { act, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { authClientMock, failWith, signedInResult } from "../testing/auth-client-mock";
import { loginText } from "../testing/login-text";
import { renderWithQuery } from "../testing/render-with-query";
import { SignInForm } from "./sign-in-form";

vi.mock("@/lib/auth-client", async () => (await import("../testing/auth-client-mock")).authClientModule());

const renderForm = () => {
  const onSignedIn = vi.fn();
  const onTwoFactorRequired = vi.fn();
  renderWithQuery(
    <SignInForm
      text={loginText}
      forgotPasswordHref="/fr/forgot-password"
      onSignedIn={onSignedIn}
      onTwoFactorRequired={onTwoFactorRequired}
    />,
  );
  return { onSignedIn, onTwoFactorRequired };
};

const fillAndSubmit = async (user: ReturnType<typeof userEvent.setup>, email: string, password: string) => {
  if (email) await user.type(screen.getByLabelText("Adresse courriel"), email);
  if (password) await user.type(screen.getByLabelText("Mot de passe"), password);
  await user.click(screen.getByRole("button", { name: "S'inscrire" }));
};

beforeEach(() => {
  vi.resetAllMocks();
  localStorage.clear();
});

afterEach(() => {
  vi.useRealTimers();
});

describe("SignInForm", () => {
  it("shows the Figma fields, the forgot-password link and the submit button", () => {
    renderForm();
    expect(screen.getByLabelText("Adresse courriel")).toHaveAttribute("type", "email");
    expect(screen.getByLabelText("Mot de passe")).toHaveAttribute("type", "password");
    expect(screen.getByRole("link", { name: "Mot de passe oublié ?" })).toHaveAttribute("href", "/fr/forgot-password");
    expect(screen.getByRole("button", { name: "S'inscrire" })).toHaveAttribute("type", "submit");
  });

  it("validates on the client before calling the server", async () => {
    const user = userEvent.setup();
    renderForm();
    await fillAndSubmit(user, "", "");
    expect(screen.getByText("Saisissez votre adresse courriel.")).toBeInTheDocument();
    expect(screen.getByText("Saisissez votre mot de passe.")).toBeInTheDocument();
    expect(authClientMock.signInEmail).not.toHaveBeenCalled();
  });

  it("rejects an invalid email", async () => {
    const user = userEvent.setup();
    renderForm();
    await fillAndSubmit(user, "not-an-email", "whatever");
    expect(screen.getByText("Adresse courriel invalide.")).toBeInTheDocument();
    expect(screen.getByLabelText("Adresse courriel")).toHaveAttribute("aria-invalid", "true");
    expect(authClientMock.signInEmail).not.toHaveBeenCalled();
  });

  it("signs in an account without 2FA", async () => {
    authClientMock.signInEmail.mockResolvedValue(signedInResult);
    const user = userEvent.setup();
    const { onSignedIn, onTwoFactorRequired } = renderForm();
    await fillAndSubmit(user, "  none@example.com ", "Stolos-Test-2026");
    expect(authClientMock.signInEmail).toHaveBeenCalledWith(
      expect.objectContaining({ email: "none@example.com", password: "Stolos-Test-2026" }),
    );
    expect(onSignedIn).toHaveBeenCalledOnce();
    expect(onTwoFactorRequired).not.toHaveBeenCalled();
  });

  it("hands over to the second step with the account's methods", async () => {
    authClientMock.signInEmail.mockResolvedValue({
      data: { twoFactorRedirect: true, twoFactorMethods: ["totp", "otp"] },
      error: null,
    });
    const user = userEvent.setup();
    const { onSignedIn, onTwoFactorRequired } = renderForm();
    await fillAndSubmit(user, "both@example.com", "Stolos-Test-2026");
    expect(onTwoFactorRequired).toHaveBeenCalledWith(["totp", "otp"]);
    expect(onSignedIn).not.toHaveBeenCalled();
  });

  it("shows wrong credentials clearly", async () => {
    authClientMock.signInEmail.mockImplementation(failWith({ status: 401, code: "INVALID_EMAIL_OR_PASSWORD" }));
    const user = userEvent.setup();
    const { onSignedIn } = renderForm();
    await fillAndSubmit(user, "none@example.com", "wrong-password");
    expect(await screen.findByRole("alert")).toHaveTextContent("Adresse courriel ou mot de passe incorrect.");
    expect(onSignedIn).not.toHaveBeenCalled();
  });

  it("shows a generic message when the server cannot be reached", async () => {
    authClientMock.signInEmail.mockRejectedValue(new TypeError("Failed to fetch"));
    const user = userEvent.setup();
    renderForm();
    await fillAndSubmit(user, "none@example.com", "Stolos-Test-2026");
    expect(await screen.findByRole("alert")).toHaveTextContent("Une erreur est survenue.");
  });

  it("blocks the button and counts down after too many attempts", async () => {
    vi.useFakeTimers({ toFake: ["Date", "setInterval", "clearInterval"] });
    authClientMock.signInEmail.mockImplementation(failWith({ status: 429 }, { "X-Retry-After": "10" }));
    const user = userEvent.setup();
    renderForm();
    await fillAndSubmit(user, "none@example.com", "wrong-password");

    expect(await screen.findByRole("alert")).toHaveTextContent("Trop de tentatives. Réessayez dans 10 s.");
    const submit = screen.getByRole("button", { name: "S'inscrire" });
    expect(submit).toBeDisabled();

    act(() => vi.advanceTimersByTime(4_000));
    expect(screen.getByRole("alert")).toHaveTextContent("Réessayez dans 6 s.");

    act(() => vi.advanceTimersByTime(6_000));
    expect(submit).toBeEnabled();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("clears the previous server error on a new attempt", async () => {
    authClientMock.signInEmail
      .mockImplementationOnce(failWith({ status: 401, code: "INVALID_EMAIL_OR_PASSWORD" }))
      .mockResolvedValueOnce(signedInResult);
    const user = userEvent.setup();
    const { onSignedIn } = renderForm();
    await fillAndSubmit(user, "none@example.com", "wrong-password");
    expect(await screen.findByRole("alert")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "S'inscrire" }));
    expect(onSignedIn).toHaveBeenCalledOnce();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });
});
