import { getIntlayer } from "intlayer";
import { AuthShell } from "@/features/auth/components/auth-shell";
import type { CompanyText } from "@/features/companies/company-text";
import { CompanyBackground } from "@/features/companies/components/company-background";
import { getAppLocale } from "@/i18n/app-locale";

export default async function AuthLayout({ children }: LayoutProps<"/[locale]">) {
  const locale = await getAppLocale();
  const companyText: CompanyText = getIntlayer("companies", locale);

  return (
    <AuthShell logoLabel="Stolos" background={<CompanyBackground locale={locale} text={companyText} />}>
      {children}
    </AuthShell>
  );
}
