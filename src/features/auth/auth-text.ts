import type { AuthErrorMessages } from "./lib/auth-error-message";
import type { ValidationMessageKey } from "./lib/schemas";
import type { TwoFactorMode } from "./lib/two-factor-methods";
import type { TwoFactorRestartReason } from "./lib/two-factor-step";

/**
 * Translated texts the client components receive as props, from `auth.content.ts` read on the server.
 * Keeping them plain props lets the pages stay static and the components testable without Intlayer.
 */
export type ValidationMessages = Record<ValidationMessageKey, string>;

export interface AuthFieldText {
  email: string;
  password: string;
  confirmPassword: string;
  showPassword: string;
  hidePassword: string;
}

/** Shared by every auth form. */
export interface AuthFormText {
  fields: AuthFieldText;
  validation: ValidationMessages;
  errors: AuthErrorMessages;
}

export interface AccountText {
  title: string;
  /** Contains a `{name}` placeholder. */
  greeting: string;
  emailLabel: string;
  signOut: string;
  signOutError: string;
  loading: string;
}

export interface RecoveryCodeText {
  /** Heading of the card while a recovery code is used. */
  title: string;
  label: string;
  submit: string;
  useVerificationCode: string;
  hint: string;
}

export interface TwoFactorText {
  title: string;
  codeLabel: string;
  /** Contains a `{position}` placeholder. */
  digitLabel: string;
  instructions: Record<TwoFactorMode, string>;
  useRecoveryCode: string;
  sendEmailCode: string;
  resendEmailCode: string;
  /** Contains a `{seconds}` placeholder. */
  countdown: string;
  emailCodeSent: string;
  recovery: RecoveryCodeText;
}

export interface PasswordResetText extends AuthFormText {
  loading: string;
  backToSignIn: string;
  forgot: { title: string; subtitle: string; submit: string };
  /** `countdown` contains a `{seconds}` placeholder. */
  sent: { title: string; description: string; resend: string; countdown: string; resent: string };
  reset: { title: string; subtitle: string; newPassword: string; submit: string };
  invalidLink: { title: string; description: string; requestNewLink: string };
}

export interface LoginText extends AuthFormText {
  loading: string;
  /** Shown on the sign-in form after a successful password reset. */
  passwordChanged: string;
  tabs: { label: string; signIn: string; signUp: string };
  signIn: { title: string; subtitle: string; forgotPassword: string; submit: string };
  signUp: { title: string; subtitle: string; submit: string };
  legal: { label: string; terms: string; privacy: string };
  twoFactor: TwoFactorText;
  /** Shown on the sign-in form when the second step sends the user back to it. */
  restartNotices: Record<TwoFactorRestartReason, string>;
}
