import { beforeEach, describe, expect, it, vi } from "vitest";
import { authClientMock as client, failWith, okResult } from "../testing/auth-client-mock";
import { AuthRequestError } from "./auth-error";
import {
  requestPasswordReset,
  resetPassword,
  sendEmailCode,
  signInWithEmail,
  signOut,
  signUpWithEmail,
  verifyRecoveryCode,
  verifyTwoFactorCode,
} from "./auth-requests";

vi.mock("@/lib/auth-client", async () => (await import("../testing/auth-client-mock")).authClientModule());

const user = { id: "u1", email: "jane.doe@example.com", name: "jane.doe" };

beforeEach(() => {
  vi.resetAllMocks();
});

describe("signInWithEmail", () => {
  it("sends the credentials and reports a signed-in account", async () => {
    client.signInEmail.mockResolvedValue({ data: { redirect: false, token: "t", user }, error: null });

    await expect(signInWithEmail({ email: "jane.doe@example.com", password: "secret" })).resolves.toEqual({
      status: "signedIn",
    });
    expect(client.signInEmail).toHaveBeenCalledWith(
      expect.objectContaining({ email: "jane.doe@example.com", password: "secret" }),
    );
  });

  it("reports the second step with the account's methods", async () => {
    client.signInEmail.mockResolvedValue({
      data: { twoFactorRedirect: true, twoFactorMethods: ["otp", "totp"] },
      error: null,
    });

    await expect(signInWithEmail({ email: "both@example.com", password: "secret" })).resolves.toEqual({
      status: "twoFactorRequired",
      methods: ["totp", "otp"],
    });
  });

  it("rejects a second step without usable methods", async () => {
    client.signInEmail.mockResolvedValue({ data: { twoFactorRedirect: true, twoFactorMethods: ["sms"] }, error: null });

    await expect(signInWithEmail({ email: "x@example.com", password: "secret" })).rejects.toBeInstanceOf(AuthRequestError);
  });

  it("throws the normalized server error", async () => {
    client.signInEmail.mockResolvedValue({ data: null, error: { status: 401, code: "INVALID_EMAIL_OR_PASSWORD" } });

    await expect(signInWithEmail({ email: "x@example.com", password: "wrong" })).rejects.toMatchObject({
      kind: { type: "invalidCredentials" },
    });
  });
});

describe("signUpWithEmail", () => {
  it("creates the account with a name derived from the email", async () => {
    client.signUpEmail.mockResolvedValue({ data: { token: "t", user }, error: null });

    await expect(signUpWithEmail({ email: "jane.doe@example.com", password: "long-enough" })).resolves.toBeUndefined();
    expect(client.signUpEmail).toHaveBeenCalledWith(
      expect.objectContaining({ email: "jane.doe@example.com", password: "long-enough", name: "jane.doe" }),
    );
  });

  it("throws when the email is already used", async () => {
    client.signUpEmail.mockResolvedValue({
      data: null,
      error: { status: 422, code: "USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL" },
    });

    await expect(signUpWithEmail({ email: "none@example.com", password: "long-enough" })).rejects.toMatchObject({
      kind: { type: "emailTaken" },
    });
  });
});

describe("signOut", () => {
  it("ends the session", async () => {
    client.signOut.mockResolvedValue({ data: { success: true }, error: null });

    await expect(signOut()).resolves.toBeUndefined();
    expect(client.signOut).toHaveBeenCalledOnce();
  });

  it("throws when the server refuses", async () => {
    client.signOut.mockResolvedValue({ data: null, error: { status: 500 } });

    await expect(signOut()).rejects.toMatchObject({ kind: { type: "unknown" } });
  });
});

describe("verifyTwoFactorCode", () => {
  it("verifies an app code", async () => {
    client.verifyTotp.mockResolvedValue(okResult);
    await expect(verifyTwoFactorCode({ code: "123456", verifiers: ["totp"] })).resolves.toBeUndefined();
    expect(client.verifyTotp).toHaveBeenCalledWith(expect.objectContaining({ code: "123456" }));
    expect(client.verifyOtp).not.toHaveBeenCalled();
  });

  it("verifies an email code", async () => {
    client.verifyOtp.mockResolvedValue(okResult);
    await verifyTwoFactorCode({ code: "123456", verifiers: ["otp"] });
    expect(client.verifyOtp).toHaveBeenCalledWith(expect.objectContaining({ code: "123456" }));
  });

  it("falls back to the app code when the email code is wrong (app + email)", async () => {
    client.verifyOtp.mockImplementation(failWith({ status: 401, code: "INVALID_CODE" }));
    client.verifyTotp.mockResolvedValue(okResult);
    await expect(verifyTwoFactorCode({ code: "123456", verifiers: ["otp", "totp"] })).resolves.toBeUndefined();
    expect(client.verifyTotp).toHaveBeenCalledOnce();
  });

  it("stops on an error the next verifier cannot fix", async () => {
    client.verifyOtp.mockImplementation(failWith({ status: 401, code: "INVALID_TWO_FACTOR_COOKIE" }));
    await expect(verifyTwoFactorCode({ code: "123456", verifiers: ["otp", "totp"] })).rejects.toMatchObject({
      kind: { type: "twoFactorExpired" },
    });
    expect(client.verifyTotp).not.toHaveBeenCalled();
  });

  it("reports the last verifier's error when every verifier refuses the code", async () => {
    client.verifyOtp.mockImplementation(failWith({ status: 400, code: "OTP_HAS_EXPIRED" }));
    client.verifyTotp.mockImplementation(failWith({ status: 401, code: "INVALID_CODE" }));
    await expect(verifyTwoFactorCode({ code: "123456", verifiers: ["otp", "totp"] })).rejects.toMatchObject({
      kind: { type: "invalidCode" },
    });
  });
});

describe("sendEmailCode", () => {
  it("asks the server for an email code", async () => {
    client.sendOtp.mockResolvedValue(okResult);
    await expect(sendEmailCode()).resolves.toBeUndefined();
    expect(client.sendOtp).toHaveBeenCalledOnce();
  });

  it("reports the server's resend delay", async () => {
    client.sendOtp.mockImplementation(failWith({ status: 429 }, { "X-Retry-After": "21" }));
    await expect(sendEmailCode()).rejects.toMatchObject({ kind: { type: "rateLimited", retryAfterSeconds: 21 } });
  });
});

describe("verifyRecoveryCode", () => {
  it("sends the recovery code as given", async () => {
    client.verifyBackupCode.mockResolvedValue(okResult);
    await expect(verifyRecoveryCode("abcde-12345")).resolves.toBeUndefined();
    expect(client.verifyBackupCode).toHaveBeenCalledWith(expect.objectContaining({ code: "abcde-12345" }));
  });

  it("throws when the code is refused", async () => {
    client.verifyBackupCode.mockImplementation(failWith({ status: 401, code: "INVALID_BACKUP_CODE" }));
    await expect(verifyRecoveryCode("abcde-12345")).rejects.toMatchObject({ kind: { type: "invalidRecoveryCode" } });
  });
});
describe("requestPasswordReset", () => {
  it("asks for a link that comes back to the reset page", async () => {
    client.requestPasswordReset.mockResolvedValue({ data: { status: true }, error: null });
    await expect(
      requestPasswordReset({ email: "jane@example.com", redirectTo: "/fr/reset-password" }),
    ).resolves.toBeUndefined();
    expect(client.requestPasswordReset).toHaveBeenCalledWith(
      expect.objectContaining({ email: "jane@example.com", redirectTo: "/fr/reset-password" }),
    );
  });

  it("reports the server's resend delay", async () => {
    client.requestPasswordReset.mockImplementation(failWith({ status: 429 }, { "X-Retry-After": "30" }));
    await expect(
      requestPasswordReset({ email: "jane@example.com", redirectTo: "/fr/reset-password" }),
    ).rejects.toMatchObject({ kind: { type: "rateLimited", retryAfterSeconds: 30 } });
  });
});

describe("resetPassword", () => {
  it("sets the new password with the link's token", async () => {
    client.resetPassword.mockResolvedValue({ data: { status: true }, error: null });
    await expect(resetPassword({ newPassword: "long-enough", token: "tok123" })).resolves.toBeUndefined();
    expect(client.resetPassword).toHaveBeenCalledWith(
      expect.objectContaining({ newPassword: "long-enough", token: "tok123" }),
    );
  });

  it("throws when the link is invalid, expired or used", async () => {
    client.resetPassword.mockImplementation(failWith({ status: 400, code: "INVALID_TOKEN" }));
    await expect(resetPassword({ newPassword: "long-enough", token: "tok123" })).rejects.toMatchObject({
      kind: { type: "invalidToken" },
    });
  });
});