import "server-only";
import type { AppLocale } from "@/i18n/locale";
import type { Company } from "../lib/company-schema";
import { COMPANIES } from "./companies.data";

/** The background cards, with each description in the requested language. */
export const getCompanies = (locale: AppLocale): Company[] =>
  COMPANIES.map(({ description, ...company }) => ({ ...company, description: description[locale] }));
