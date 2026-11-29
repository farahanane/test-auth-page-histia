import { z } from "zod";
import { authClient } from "@/lib/auth-client";
import { AuthRequestError, getErrorKind } from "./auth-error";
import { callAuth } from "./call-auth";
import { nameFromEmail } from "./name-from-email";
import type { SignInValues, SignUpValues } from "./schemas";
import { shouldTryNextVerifier, type TwoFactorMethod, toTwoFactorMethods } from "./two-factor-methods";

export type SignInOutcome = { status: "signedIn" } | { status: "twoFactorRequired"; methods: TwoFactorMethod[] };

const signedInSchema = z.object({ user: z.object({ id: z.string() }) });

const signInSchema = z.union([
  z
    .object({ twoFactorRedirect: z.literal(true), twoFactorMethods: z.array(z.string()) })
    .transform(({ twoFactorMethods }, context): SignInOutcome => {
      const methods = toTwoFactorMethods(twoFactorMethods);
      if (!methods) {
        context.addIssue({ code: "custom", message: "No usable two-factor method" });
        return z.NEVER;
      }
      return { status: "twoFactorRequired", methods };
    }),
  signedInSchema.transform((): SignInOutcome => ({ status: "signedIn" })),
]);

export const signInWithEmail = ({ email, password }: SignInValues): Promise<SignInOutcome> =>
  callAuth((fetchOptions) => authClient.signIn.email({ email, password, fetchOptions }), signInSchema);

/** Sign-up signs the user in (README). The API requires a name that Figma does not ask for (CLAR-5). */
export const signUpWithEmail = async ({ email, password }: Pick<SignUpValues, "email" | "password">): Promise<void> => {
  await callAuth(
    (fetchOptions) => authClient.signUp.email({ email, password, name: nameFromEmail(email), fetchOptions }),
    signedInSchema,
  );
};

export const signOut = async (): Promise<void> => {
  await callAuth((fetchOptions) => authClient.signOut({ fetchOptions }), z.unknown());
};

// The second-step calls rely on Better-Auth's httpOnly 2FA cookie; a success opens the session.

export const sendEmailCode = async (): Promise<void> => {
  await callAuth((fetchOptions) => authClient.twoFactor.sendOtp({ fetchOptions }), z.unknown());
};

const verifyWith = (method: TwoFactorMethod, code: string) =>
  callAuth(
    (fetchOptions) =>
      method === "totp"
        ? authClient.twoFactor.verifyTotp({ code, fetchOptions })
        : authClient.twoFactor.verifyOtp({ code, fetchOptions }),
    z.unknown(),
  );

/** Tries each verifier in order; moves on only when the next one may still accept the code. */
export const verifyTwoFactorCode = async ({
  code,
  verifiers,
}: {
  code: string;
  verifiers: readonly TwoFactorMethod[];
}): Promise<void> => {
  for (const [index, method] of verifiers.entries()) {
    try {
      await verifyWith(method, code);
      return;
    } catch (error) {
      const isLast = index === verifiers.length - 1;
      if (isLast || !shouldTryNextVerifier(getErrorKind(error))) throw error;
    }
  }
  throw new AuthRequestError({ type: "unknown" });
};

export const verifyRecoveryCode = async (code: string): Promise<void> => {
  await callAuth((fetchOptions) => authClient.twoFactor.verifyBackupCode({ code, fetchOptions }), z.unknown());
};

/** Same answer whether the account exists or not (README); the link leads back to `redirectTo?token=…`. */
export const requestPasswordReset = async ({ email, redirectTo }: { email: string; redirectTo: string }): Promise<void> => {
  await callAuth((fetchOptions) => authClient.requestPasswordReset({ email, redirectTo, fetchOptions }), z.unknown());
};

export const resetPassword = async ({ newPassword, token }: { newPassword: string; token: string }): Promise<void> => {
  await callAuth((fetchOptions) => authClient.resetPassword({ newPassword, token, fetchOptions }), z.unknown());
};
