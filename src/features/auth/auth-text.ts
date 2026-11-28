import type { AuthErrorMessages } from "./lib/auth-error-message";
import type { ValidationMessageKey } from "./lib/schemas";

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

export interface LoginText extends AuthFormText {
  tabs: { label: string; signIn: string; signUp: string };
  signIn: { title: string; subtitle: string; forgotPassword: string; submit: string };
  signUp: { title: string; subtitle: string; submit: string };
  legal: { label: string; terms: string; privacy: string };
}
