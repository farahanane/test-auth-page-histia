import type { AuthFormText } from "../auth-text";
import type { SimpleAuthErrorType } from "./auth-error";
import { isValidationMessageKey } from "./schemas";

/** Server errors shown under a field rather than in the form alert. */
export const FIELD_SERVER_ERRORS = [
  "emailTaken",
  "passwordTooShort",
  "passwordTooLong",
  "invalidRecoveryCode",
] as const satisfies readonly SimpleAuthErrorType[];

export type FieldServerError = (typeof FIELD_SERVER_ERRORS)[number];

export const isFieldServerError = (value: string): value is FieldServerError =>
  FIELD_SERVER_ERRORS.some((type) => type === value);

/**
 * Text for the message key set on a form field: a schema key, or a server error placed on the field.
 * Anything else falls back to the generic error, so raw library messages are never displayed.
 */
export const getFieldErrorMessage = (
  key: string | undefined,
  { validation, errors }: Pick<AuthFormText, "validation" | "errors">,
): string | undefined => {
  if (!key) return undefined;
  if (isValidationMessageKey(key)) return validation[key];
  if (isFieldServerError(key)) return errors[key];
  return errors.unknown;
};
