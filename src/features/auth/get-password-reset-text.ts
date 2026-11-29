import { getIntlayer } from "intlayer";
import type { AppLocale } from "@/i18n/locale";
import type { PasswordResetText } from "./auth-text";

/** Server side: the password-reset screens reuse the shared field, validation and error texts. */
export const getPasswordResetText = (locale: AppLocale): PasswordResetText => {
  const { fields, validation, errors } = getIntlayer("auth", locale);
  return { fields, validation, errors, ...getIntlayer("password-reset", locale) };
};
