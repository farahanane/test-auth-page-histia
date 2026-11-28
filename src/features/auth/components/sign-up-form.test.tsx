import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { authClientMock, failWith, signedInResult } from "../testing/auth-client-mock";
import { loginText } from "../testing/login-text";
import { renderWithQuery } from "../testing/render-with-query";
import { SignUpForm } from "./sign-up-form";

vi.mock("@/lib/auth-client", async () => (await import("../testing/auth-client-mock")).authClientModule());

const renderForm = () => {
  const onSignedUp = vi.fn();
  renderWithQuery(<SignUpForm text={loginText} onSignedUp={onSignedUp} />);
  return { onSignedUp };
};

const fillAndSubmit = async (
  user: ReturnType<typeof userEvent.setup>,
  { email, password, confirmPassword }: { email: string; password: string; confirmPassword: string },
) => {
  if (email) await user.type(screen.getByLabelText("Adresse courriel"), email);
  if (password) await user.type(screen.getByLabelText("Mot de passe"), password);
  if (confirmPassword) await user.type(screen.getByLabelText("Confirmer le mot de passe"), confirmPassword);
  await user.click(screen.getByRole("button", { name: "Créer mon compte" }));
};

beforeEach(() => {
  vi.resetAllMocks();
  localStorage.clear();
});

describe("SignUpForm", () => {
  it("shows email, password and confirmation fields, without a name field", () => {
    renderForm();
    expect(screen.getByLabelText("Adresse courriel")).toBeInTheDocument();
    expect(screen.getByLabelText("Mot de passe")).toHaveAttribute("autocomplete", "new-password");
    expect(screen.getByLabelText("Confirmer le mot de passe")).toHaveAttribute("autocomplete", "new-password");
    expect(screen.getAllByRole("textbox")).toHaveLength(1);
  });

  it("requires at least 8 characters", async () => {
    const user = userEvent.setup();
    renderForm();
    await fillAndSubmit(user, { email: "new@example.com", password: "short", confirmPassword: "short" });
    expect(screen.getByText("8 caractères minimum.")).toBeInTheDocument();
    expect(authClientMock.signUpEmail).not.toHaveBeenCalled();
  });

  it("requires matching passwords", async () => {
    const user = userEvent.setup();
    renderForm();
    await fillAndSubmit(user, { email: "new@example.com", password: "long-enough", confirmPassword: "different" });
    expect(screen.getByText("Les mots de passe ne correspondent pas.")).toBeInTheDocument();
    expect(authClientMock.signUpEmail).not.toHaveBeenCalled();
  });

  it("creates the account, named after the email, and reports it signed in", async () => {
    authClientMock.signUpEmail.mockResolvedValue(signedInResult);
    const user = userEvent.setup();
    const { onSignedUp } = renderForm();
    await fillAndSubmit(user, { email: "jane.doe@example.com", password: "long-enough", confirmPassword: "long-enough" });
    expect(authClientMock.signUpEmail).toHaveBeenCalledWith(
      expect.objectContaining({ email: "jane.doe@example.com", password: "long-enough", name: "jane.doe" }),
    );
    expect(authClientMock.signUpEmail.mock.calls[0]?.[0]).not.toHaveProperty("confirmPassword");
    expect(onSignedUp).toHaveBeenCalledOnce();
  });

  it("shows an already used email under the email field", async () => {
    authClientMock.signUpEmail.mockImplementation(
      failWith({ status: 422, code: "USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL" }),
    );
    const user = userEvent.setup();
    const { onSignedUp } = renderForm();
    await fillAndSubmit(user, { email: "none@example.com", password: "long-enough", confirmPassword: "long-enough" });
    expect(await screen.findByText("Un compte existe déjà avec cette adresse.")).toBeInTheDocument();
    expect(screen.getByLabelText("Adresse courriel")).toHaveAttribute("aria-invalid", "true");
    expect(onSignedUp).not.toHaveBeenCalled();
  });

  it("shows a password refused by the server under the password field", async () => {
    authClientMock.signUpEmail.mockImplementation(failWith({ status: 400, code: "PASSWORD_TOO_SHORT" }));
    const user = userEvent.setup();
    renderForm();
    await fillAndSubmit(user, { email: "new@example.com", password: "long-enough", confirmPassword: "long-enough" });
    expect(await screen.findByText("8 caractères minimum.")).toBeInTheDocument();
    expect(screen.getByLabelText("Mot de passe")).toHaveAttribute("aria-invalid", "true");
  });

  it("shows other server errors in an alert", async () => {
    authClientMock.signUpEmail.mockImplementation(failWith({ status: 500 }));
    const user = userEvent.setup();
    renderForm();
    await fillAndSubmit(user, { email: "new@example.com", password: "long-enough", confirmPassword: "long-enough" });
    expect(await screen.findByRole("alert")).toHaveTextContent("Une erreur est survenue.");
  });
});
