import { type NextRequest, NextResponse } from "next/server";
import type { CompaniesResponse } from "@/features/companies/lib/company-schema";
import { getCompanies } from "@/features/companies/server/get-companies";
import { isAppLocale } from "@/i18n/locale";

/** REQ-31: content of the background company cards, served by the server. `?locale=fr|en` is required. */
export const GET = (request: NextRequest): NextResponse => {
  const locale = request.nextUrl.searchParams.get("locale");
  if (!locale || !isAppLocale(locale)) {
    return NextResponse.json({ error: "INVALID_LOCALE" }, { status: 400 });
  }
  return NextResponse.json({ companies: getCompanies(locale) } satisfies CompaniesResponse);
};
