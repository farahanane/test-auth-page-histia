import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { authClientMock, failWith, okResult, signedInResult } from "../testing/auth-client-mock";
import { loginText } from "../testing/login-text";
import { renderWithQuery } from "../testing/render-with-query";
import { LoginFlow } from "./login-flow";

vi.mock("@/lib/auth-client", async () => (await import("../testing/auth-client-mock")).authClientModule());

const navigation = vi.hoisted(() => ({ replace: vi.fn(), search: "" }));
vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace: navigation.replace }),
  useSearchParams: () => new URLSearchParams(navigation.search),
}));

const renderFlow = () =>
  renderWithQuery(
    <LoginFlow
      text={loginText}
      accountHref="/fr/account"
      loginHref="/fr/login"
      forgotPasswordHref="/fr/forgot-password"
      resendCooldownSeconds={30}
    />,
  );

const enterCode = async (user: ReturnType<typeof userEvent.setup>, code: string) => {
  await user.click(screen.getByLabelText("Chiffre 1 sur 6"));
  await user.paste(code);
};

beforeEach(() => {
  vi.resetAllMocks();
  navigation.search = "";
  localStorage.clear();
});

describe("LoginFlow", () => {
  it("shows the sign-in card outside the second step", () => {
    renderFlow();
    expect(screen.getByRole("tab", { name: "Connexion" })).toBeInTheDocument();
  });

  it("shows the second step from the URL, so it survives a reload", () => {
    navigation.search = "step=verify&methods=totp";
    renderFlow();
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Confirmez votre identité");
    expect(screen.queryByRole("tab")).not.toBeInTheDocument();
  });

  it("confirms a password change with a non-alarming message", () => {
    navigation.search = "reset=done";
    renderFlow();
    expect(screen.getByRole("status")).toHaveTextContent(loginText.passwordChanged);
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("ignores a second step with invalid methods", () => {
    navigation.search = "step=verify&methods=sms";
    renderFlow();
    expect(screen.getByRole("tab", { name: "Connexion" })).toBeInTheDocument();
  });

  it("goes to the account page after a sign-in without 2FA", async () => {
    authClientMock.signInEmail.mockResolvedValue(signedInResult);
    const user = userEvent.setup();
    renderFlow();
    await user.type(screen.getByLabelText("Adresse courriel"), "none@example.com");
    await user.type(screen.getByLabelText("Mot de passe"), "Stolos-Test-2026");
    await user.click(screen.getByRole("button", { name: "S'inscrire" }));
    expect(navigation.replace).toHaveBeenCalledWith("/fr/account");
  });

  it("opens the second step in the URL when the account has 2FA", async () => {
    authClientMock.signInEmail.mockResolvedValue({
      data: { twoFactorRedirect: true, twoFactorMethods: ["totp", "otp"] },
      error: null,
    });
    const user = userEvent.setup();
    renderFlow();
    await user.type(screen.getByLabelText("Adresse courriel"), "both@example.com");
    await user.type(screen.getByLabelText("Mot de passe"), "Stolos-Test-2026");
    await user.click(screen.getByRole("button", { name: "S'inscrire" }));
    expect(navigation.replace).toHaveBeenCalledWith("?step=verify&methods=totp,otp");
  });

  it("goes to the account page once the code is verified", async () => {
    navigation.search = "step=verify&methods=totp";
    authClientMock.verifyTotp.mockResolvedValue(okResult);
    const user = userEvent.setup();
    renderFlow();
    await enterCode(user, "123456");
    await waitFor(() => expect(navigation.replace).toHaveBeenCalledWith("/fr/account"));
  });

  it("remembers in the URL that an email code was requested", async () => {
    navigation.search = "step=verify&methods=totp,otp";
    authClientMock.sendOtp.mockResolvedValue(okResult);
    const user = userEvent.setup();
    renderFlow();
    await user.click(screen.getByRole("button", { name: "Envoyer un code par courriel" }));
    await waitFor(() =>
      expect(navigation.replace).toHaveBeenCalledWith("?step=verify&methods=totp,otp&emailCode=sent"),
    );
  });

  it("goes back to sign-in with an explanation when the attempt expired", async () => {
    navigation.search = "step=verify&methods=totp";
    authClientMock.verifyTotp.mockImplementation(failWith({ status: 401, code: "INVALID_TWO_FACTOR_COOKIE" }));
    const user = userEvent.setup();
    const { rerender } = renderFlow();
    await enterCode(user, "123456");
    await waitFor(() => expect(navigation.replace).toHaveBeenCalledWith("/fr/login"));

    navigation.search = "";
    rerender(
      <LoginFlow
        text={loginText}
        accountHref="/fr/account"
        loginHref="/fr/login"
        forgotPasswordHref="/fr/forgot-password"
        resendCooldownSeconds={30}
      />,
    );
    expect(screen.getByRole("alert")).toHaveTextContent(loginText.restartNotices.expired);
  });
});
