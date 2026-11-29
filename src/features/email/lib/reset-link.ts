import { type AppLocale, isAppLocale } from "@/i18n/locale";

export interface ResetLink {
  href: string;
  /** Language of the page the link leads to, used for the email itself. */
  locale: AppLocale;
}

const DEFAULT_EMAIL_LOCALE: AppLocale = "fr";

const localeOfPath = (path: string | null): AppLocale => {
  const segment = path?.split("/")[1];
  return segment && isAppLocale(segment) ? segment : DEFAULT_EMAIL_LOCALE;
};

/**
 * Reads a reset link stored by the server (`…/reset-password/<token>?callbackURL=/fr/reset-password`).
 * Only http(s) links are accepted, so the stored value can never become a `javascript:` href.
 */
export const parseResetLink = (content: string): ResetLink | null => {
  if (!URL.canParse(content)) return null;
  const url = new URL(content);
  if (url.protocol !== "http:" && url.protocol !== "https:") return null;
  return { href: content, locale: localeOfPath(url.searchParams.get("callbackURL")) };
};
