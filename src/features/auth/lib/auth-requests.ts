import { z } from "zod";
import { authClient } from "@/lib/auth-client";
import { callAuth } from "./call-auth";
import { nameFromEmail } from "./name-from-email";
import type { SignInValues, SignUpValues } from "./schemas";
import { type TwoFactorMethod, toTwoFactorMethods } from "./two-factor-methods";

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
