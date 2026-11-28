import { describe, expect, it } from "vitest";
import { type AuthErrorMessages, getAuthErrorMessage } from "./auth-error-message";

const messages: AuthErrorMessages = {
  invalidCredentials: "invalidCredentials",
  emailTaken: "emailTaken",
  passwordTooShort: "passwordTooShort",
  passwordTooLong: "passwordTooLong",
  invalidCode: "invalidCode",
  invalidRecoveryCode: "invalidRecoveryCode",
  emailCodeExpired: "emailCodeExpired",
  tooManyCodeAttempts: "tooManyCodeAttempts",
  accountLocked: "accountLocked",
  twoFactorExpired: "twoFactorExpired",
  invalidToken: "invalidToken",
  unknown: "unknown",
  rateLimited: "Retry in {seconds} s",
  rateLimitedWithoutDelay: "Retry later",
};

describe("getAuthErrorMessage", () => {
  it("gives the message of each error", () => {
    expect(getAuthErrorMessage({ type: "invalidCredentials" }, messages)).toBe("invalidCredentials");
    expect(getAuthErrorMessage({ type: "unknown" }, messages)).toBe("unknown");
  });

  it("says how long to wait after a 429", () => {
    expect(getAuthErrorMessage({ type: "rateLimited", retryAfterSeconds: 7 }, messages)).toBe("Retry in 7 s");
  });

  it("falls back to a message without a delay when the server gave none", () => {
    expect(getAuthErrorMessage({ type: "rateLimited", retryAfterSeconds: null }, messages)).toBe("Retry later");
  });
});
