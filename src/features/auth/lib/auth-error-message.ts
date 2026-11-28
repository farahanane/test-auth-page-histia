import { formatMessage } from "@/i18n/format-message";
import type { AuthErrorKind, SimpleAuthErrorType } from "./auth-error";

/** Translated text for every normalized error; `rateLimited` contains a `{seconds}` placeholder. */
export type AuthErrorMessages = Record<SimpleAuthErrorType, string> & {
  rateLimited: string;
  rateLimitedWithoutDelay: string;
};

export const getAuthErrorMessage = (kind: AuthErrorKind, messages: AuthErrorMessages): string => {
  if (kind.type !== "rateLimited") return messages[kind.type];
  return kind.retryAfterSeconds === null
    ? messages.rateLimitedWithoutDelay
    : formatMessage(messages.rateLimited, { seconds: kind.retryAfterSeconds });
};
