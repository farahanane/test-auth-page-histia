import { parseTwoFactorMethods, serializeTwoFactorMethods, type TwoFactorMethod } from "./two-factor-methods";

/**
 * The second step lives in the login URL (`?step=verify&methods=totp,otp`) so that a reload keeps it.
 * The methods are not secret: the proof of the first step is Better-Auth's httpOnly 2FA cookie.
 */
export interface TwoFactorStep {
  methods: TwoFactorMethod[];
  /** App + email only: an email code was requested, so a typed code may come from either source (CLAR-6). */
  emailCodeSent: boolean;
}

/** Why the second step sends the user back to the sign-in form. */
export type TwoFactorRestartReason = "expired" | "tooManyAttempts";

export const readTwoFactorStep = (params: Pick<URLSearchParams, "get">): TwoFactorStep | null => {
  if (params.get("step") !== "verify") return null;
  const methods = parseTwoFactorMethods(params.get("methods"));
  return methods ? { methods, emailCodeSent: params.get("emailCode") === "sent" } : null;
};

export const twoFactorStepSearch = ({ methods, emailCodeSent }: TwoFactorStep): string =>
  `?step=verify&methods=${serializeTwoFactorMethods(methods)}${emailCodeSent ? "&emailCode=sent" : ""}`;
