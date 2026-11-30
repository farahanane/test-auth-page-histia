import { act, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ComponentProps } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getCooldownStore } from "../lib/browser-cooldown-store";
import { authClientMock, failWith, okResult } from "../testing/auth-client-mock";
import { loginText } from "../testing/login-text";
import { renderWithQuery } from "../testing/render-with-query";
import { TwoFactorCard } from "./two-factor-card";

vi.mock("@/lib/auth-client", async () => (await import("../testing/auth-client-mock")).authClientModule());

type Props = ComponentProps<typeof TwoFactorCard>;

const renderCard = (props: Partial<Props> = {}, { strict = false } = {}) => {
  const handlers = { onEmailCodeSent: vi.fn(), onVerified: vi.fn(), onRestart: vi.fn() };
  const card = (
    <TwoFactorCard
      text={loginText}
      methods={["totp"]}
      emailCodeSent={false}
      resendCooldownSeconds={30}
      {...handlers}
      {...props}
    />
  );
  renderWithQuery(card, { strict });
  return handlers;
};

const box = (position: number) => screen.getByLabelText(`Chiffre ${position} sur 6`);

const enterCode = async (user: ReturnType<typeof userEvent.setup>, code: string) => {
  await user.click(box(1));
  await user.paste(code);
};

const boxValues = () => [1, 2, 3, 4, 5, 6].map((position) => (box(position) as HTMLInputElement).value);

beforeEach(() => {
  vi.resetAllMocks();
  localStorage.clear();
});

afterEach(() => {
  vi.useRealTimers();
});

describe("TwoFactorCard — app only", () => {
  it("asks for the app code, with a recovery option and no email option", () => {
    renderCard({ methods: ["totp"] });
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Confirmez votre identité");
    expect(screen.getByRole("group", { name: "Code de vérification" })).toBeInTheDocument();
    expect(screen.getByText(loginText.twoFactor.instructions.app)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Utiliser un code de récupération" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /code par courriel|Renvoyer/ })).not.toBeInTheDocument();
    expect(authClientMock.sendOtp).not.toHaveBeenCalled();
  });

  it("verifies as soon as six digits are entered", async () => {
    authClientMock.verifyTotp.mockResolvedValue(okResult);
    const user = userEvent.setup();
    const { onVerified } = renderCard();
    await enterCode(user, "123456");
    expect(authClientMock.verifyTotp).toHaveBeenCalledWith(expect.objectContaining({ code: "123456" }));
    await waitFor(() => expect(onVerified).toHaveBeenCalledOnce());
  });

  it("shows a wrong code, clears the boxes and puts the focus back on the first one", async () => {
    authClientMock.verifyTotp.mockImplementation(failWith({ status: 401, code: "INVALID_CODE" }));
    const user = userEvent.setup();
    const { onVerified } = renderCard();
    await enterCode(user, "123456");
    expect(await screen.findByRole("alert")).toHaveTextContent("Code invalide ou expiré.");
    expect(boxValues()).toEqual(["", "", "", "", "", ""]);
    expect(box(1)).toHaveFocus();
    expect(onVerified).not.toHaveBeenCalled();
  });

  it("sends the user back to sign-in when the attempt expired", async () => {
    authClientMock.verifyTotp.mockImplementation(failWith({ status: 401, code: "INVALID_TWO_FACTOR_COOKIE" }));
    const user = userEvent.setup();
    const { onRestart } = renderCard();
    await enterCode(user, "123456");
    await waitFor(() => expect(onRestart).toHaveBeenCalledWith("expired"));
  });

  it("sends the user back to sign-in after too many wrong app codes", async () => {
    authClientMock.verifyTotp.mockImplementation(failWith({ status: 400, code: "TOO_MANY_ATTEMPTS_REQUEST_NEW_CODE" }));
    const user = userEvent.setup();
    const { onRestart } = renderCard();
    await enterCode(user, "123456");
    await waitFor(() => expect(onRestart).toHaveBeenCalledWith("tooManyAttempts"));
  });
});

describe("TwoFactorCard — app + email", () => {
  it("offers an email code and checks the app code until one is requested", async () => {
    authClientMock.verifyTotp.mockResolvedValue(okResult);
    const user = userEvent.setup();
    renderCard({ methods: ["totp", "otp"] });
    expect(screen.getByText(loginText.twoFactor.instructions.appAndEmail)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Envoyer un code par courriel" })).toBeEnabled();
    expect(authClientMock.sendOtp).not.toHaveBeenCalled();

    await enterCode(user, "123456");
    expect(authClientMock.verifyTotp).toHaveBeenCalledOnce();
    expect(authClientMock.verifyOtp).not.toHaveBeenCalled();
  });

  it("sends an email code on request, confirms it and starts the countdown", async () => {
    vi.useFakeTimers({ toFake: ["Date", "setInterval", "clearInterval"] });
    authClientMock.sendOtp.mockResolvedValue(okResult);
    const user = userEvent.setup();
    const { onEmailCodeSent } = renderCard({ methods: ["totp", "otp"] });
    await user.click(screen.getByRole("button", { name: "Envoyer un code par courriel" }));

    expect(await screen.findByRole("status")).toHaveTextContent(loginText.twoFactor.emailCodeSent);
    expect(onEmailCodeSent).toHaveBeenCalledOnce();
    expect(screen.getByRole("button", { name: /Envoyer un code par courriel/ })).toBeDisabled();
    expect(screen.getByRole("button", { name: /Envoyer un code par courriel/ })).toHaveTextContent("(30s)");
  });

  it("once an email code was sent, tries it first and then the app code", async () => {
    authClientMock.verifyOtp.mockImplementation(failWith({ status: 401, code: "INVALID_CODE" }));
    authClientMock.verifyTotp.mockResolvedValue(okResult);
    const user = userEvent.setup();
    const { onVerified } = renderCard({ methods: ["totp", "otp"], emailCodeSent: true });
    expect(screen.getByRole("button", { name: "Renvoyer un code" })).toBeInTheDocument();

    await enterCode(user, "123456");
    await waitFor(() => expect(onVerified).toHaveBeenCalledOnce());
    expect(authClientMock.verifyOtp).toHaveBeenCalledWith(expect.objectContaining({ code: "123456" }));
    expect(authClientMock.verifyTotp).toHaveBeenCalledWith(expect.objectContaining({ code: "123456" }));
  });
});

describe("TwoFactorCard — email only", () => {
  it("sends a code automatically on arrival, once", async () => {
    authClientMock.sendOtp.mockResolvedValue(okResult);
    renderCard({ methods: ["otp"] }, { strict: true });
    expect(screen.getByText(loginText.twoFactor.instructions.email)).toBeInTheDocument();
    expect(await screen.findByRole("status")).toHaveTextContent(loginText.twoFactor.emailCodeSent);
    expect(authClientMock.sendOtp).toHaveBeenCalledOnce();
  });

  it("disables the resend button with a visible countdown, then enables it again", async () => {
    vi.useFakeTimers({ toFake: ["Date", "setInterval", "clearInterval"] });
    authClientMock.sendOtp.mockResolvedValue(okResult);
    renderCard({ methods: ["otp"] });
    const resend = await screen.findByRole("button", { name: /Renvoyer un code/ });
    await waitFor(() => expect(resend).toHaveTextContent("(30s)"));
    expect(resend).toBeDisabled();

    act(() => vi.advanceTimersByTime(30_000));
    expect(resend).toBeEnabled();
  });

  it("does not send again on reload while the cooldown runs, and keeps the countdown", async () => {
    vi.useFakeTimers({ toFake: ["Date", "setInterval", "clearInterval"] });
    getCooldownStore().start("mfa-email-code", 30);
    vi.advanceTimersByTime(12_000);
    renderCard({ methods: ["otp"] });
    // Let a (wrongly) started send reach the client before checking.
    await act(async () => {});
    expect(authClientMock.sendOtp).not.toHaveBeenCalled();
    expect(screen.getByRole("button", { name: /Renvoyer un code/ })).toHaveTextContent("(18s)");
  });

  it("verifies the email code", async () => {
    authClientMock.sendOtp.mockResolvedValue(okResult);
    authClientMock.verifyOtp.mockResolvedValue(okResult);
    const user = userEvent.setup();
    const { onVerified } = renderCard({ methods: ["otp"] });
    await enterCode(user, "654321");
    await waitFor(() => expect(onVerified).toHaveBeenCalledOnce());
    expect(authClientMock.verifyTotp).not.toHaveBeenCalled();
  });

  it("asks for a new code after too many wrong email codes", async () => {
    authClientMock.sendOtp.mockResolvedValue(okResult);
    authClientMock.verifyOtp.mockImplementation(failWith({ status: 400, code: "TOO_MANY_ATTEMPTS_REQUEST_NEW_CODE" }));
    const user = userEvent.setup();
    const { onRestart } = renderCard({ methods: ["otp"] });
    await enterCode(user, "654321");
    expect(await screen.findByRole("alert")).toHaveTextContent("Trop d'essais.");
    expect(onRestart).not.toHaveBeenCalled();
  });

  it("uses the server's delay when the send is refused (429)", async () => {
    vi.useFakeTimers({ toFake: ["Date", "setInterval", "clearInterval"] });
    authClientMock.sendOtp.mockImplementation(failWith({ status: 429 }, { "X-Retry-After": "21" }));
    renderCard({ methods: ["otp"] });
    const resend = screen.getByRole("button", { name: /Renvoyer un code/ });
    await waitFor(() => expect(resend).toHaveTextContent("(21s)"));
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });

  it("sends the user back to sign-in when the attempt expired before the code was sent", async () => {
    authClientMock.sendOtp.mockImplementation(failWith({ status: 401, code: "INVALID_TWO_FACTOR_COOKIE" }));
    const { onRestart } = renderCard({ methods: ["otp"] });
    await waitFor(() => expect(onRestart).toHaveBeenCalledWith("expired"));
  });
});

describe("TwoFactorCard — recovery code", () => {
  const openRecovery = async (user: ReturnType<typeof userEvent.setup>) =>
    user.click(screen.getByRole("button", { name: "Utiliser un code de récupération" }));

  it("switches to the recovery code and back", async () => {
    const user = userEvent.setup();
    renderCard();
    await openRecovery(user);
    expect(screen.getByRole("heading", { level: 1, name: "Saisissez un code de récupération" })).toBeInTheDocument();
    expect(screen.getByLabelText("Code de récupération")).toHaveFocus();
    expect(screen.getByText(loginText.twoFactor.recovery.hint)).toBeInTheDocument();
    expect(screen.queryByRole("group", { name: "Code de vérification" })).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Utiliser un code de vérification" }));
    expect(screen.getByRole("group", { name: "Code de vérification" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 1, name: "Confirmez votre identité" })).toBeInTheDocument();
  });

  it("signs in with a recovery code typed without its dash", async () => {
    authClientMock.verifyBackupCode.mockResolvedValue(okResult);
    const user = userEvent.setup();
    const { onVerified } = renderCard();
    await openRecovery(user);
    await user.type(screen.getByLabelText("Code de récupération"), " abcde12345 ");
    await user.click(screen.getByRole("button", { name: "Valider et se connecter" }));
    expect(authClientMock.verifyBackupCode).toHaveBeenCalledWith(expect.objectContaining({ code: "abcde-12345" }));
    await waitFor(() => expect(onVerified).toHaveBeenCalledOnce());
  });

  it("checks the format before calling the server", async () => {
    const user = userEvent.setup();
    renderCard();
    await openRecovery(user);
    await user.type(screen.getByLabelText("Code de récupération"), "abc");
    await user.click(screen.getByRole("button", { name: "Valider et se connecter" }));
    expect(screen.getByText("Code de récupération invalide.")).toBeInTheDocument();
    expect(authClientMock.verifyBackupCode).not.toHaveBeenCalled();
  });

  it("shows a refused code under the field", async () => {
    authClientMock.verifyBackupCode.mockImplementation(failWith({ status: 401, code: "INVALID_BACKUP_CODE" }));
    const user = userEvent.setup();
    const { onVerified } = renderCard();
    await openRecovery(user);
    await user.type(screen.getByLabelText("Code de récupération"), "abcde-12345");
    await user.click(screen.getByRole("button", { name: "Valider et se connecter" }));
    expect(await screen.findByText(loginText.errors.invalidRecoveryCode)).toBeInTheDocument();
    expect(screen.getByLabelText("Code de récupération")).toHaveAttribute("aria-invalid", "true");
    expect(onVerified).not.toHaveBeenCalled();
  });

  it("sends the user back to sign-in after too many wrong recovery codes", async () => {
    authClientMock.verifyBackupCode.mockImplementation(
      failWith({ status: 400, code: "TOO_MANY_ATTEMPTS_REQUEST_NEW_CODE" }),
    );
    const user = userEvent.setup();
    const { onRestart } = renderCard();
    await openRecovery(user);
    await user.type(screen.getByLabelText("Code de récupération"), "abcde-12345");
    await user.click(screen.getByRole("button", { name: "Valider et se connecter" }));
    await waitFor(() => expect(onRestart).toHaveBeenCalledWith("tooManyAttempts"));
  });
});
