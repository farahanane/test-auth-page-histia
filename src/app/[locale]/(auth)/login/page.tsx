import { getIntlayer } from "intlayer";
import { Suspense } from "react";
import { LoginCard } from "@/features/auth/components/login-card";
import { RedirectWhenSignedIn } from "@/features/auth/components/redirect-when-signed-in";
import { getAppLocale } from "@/i18n/app-locale";
import { localizedPath } from "@/i18n/locale";

export default async function LoginPage() {
  const locale = await getAppLocale();
  const accountHref = localizedPath(locale, "/account");

  return (
    <>
      {/* The card is static; only the session check waits for the request. */}
      <Suspense fallback={null}>
        <RedirectWhenSignedIn accountHref={accountHref} />
      </Suspense>
      <LoginCard
        text={getIntlayer("auth", locale)}
        accountHref={accountHref}
        forgotPasswordHref={localizedPath(locale, "/forgot-password")}
      />
    </>
  );
}
