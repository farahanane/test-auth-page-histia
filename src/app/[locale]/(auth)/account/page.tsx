import { getIntlayer } from "intlayer";
import type { Metadata } from "next";
import { Suspense } from "react";
import { AccountCard } from "@/features/auth/components/account-card";
import { AuthCardLoading } from "@/features/auth/components/auth-card";
import { getAppLocale } from "@/i18n/app-locale";
import { localizedPath } from "@/i18n/locale";

export const metadata: Metadata = { robots: { index: false } };

export default async function AccountPage() {
  const locale = await getAppLocale();
  const text = getIntlayer("account", locale);

  return (
    <Suspense fallback={<AuthCardLoading label={text.loading} />}>
      <AccountCard text={text} loginHref={localizedPath(locale, "/login")} />
    </Suspense>
  );
}
