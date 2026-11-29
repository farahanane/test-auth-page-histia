import { useQuery } from "@tanstack/react-query";
import type { AppLocale } from "@/i18n/locale";
import { type Company, companiesResponseSchema } from "../lib/company-schema";

const fetchCompanies = async (locale: AppLocale): Promise<Company[]> => {
  const response = await fetch(`/api/companies?${new URLSearchParams({ locale })}`);
  if (!response.ok) throw new Error(`Companies request failed with status ${response.status}`);
  return companiesResponseSchema.parse(await response.json()).companies;
};

/** Background company cards from `/api/companies`, validated. They never change while the page is open. */
export const useCompanies = (locale: AppLocale) =>
  useQuery({
    queryKey: ["companies", locale],
    queryFn: () => fetchCompanies(locale),
    staleTime: Number.POSITIVE_INFINITY,
  });
