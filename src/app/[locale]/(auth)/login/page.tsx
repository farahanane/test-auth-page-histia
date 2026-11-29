import { getIntlayer } from "intlayer";
import { Suspense } from "react";
import { AuthCardLoading } from "@/features/auth/components/auth-card";
import { LoginFlow } from "@/features/auth/components/login-flow";
import { RedirectWhenSignedIn } from "@/features/auth/components/redirect-when-signed-in";
import { getAppLocale } from "@/i18n/app-locale";
import { localizedPath } from "@/i18n/locale";
import { RESEND_COOLDOWN_SECONDS } from "@/lib/auth";

export default async function LoginPage() {
  const locale = await getAppLocale();
  const text = getIntlayer("auth", locale);
  const accountHref = localizedPath(locale, "/account");

  return (
    <>
      <Suspense fallback={null}>
        <RedirectWhenSignedIn accountHref={accountHref} />
      </Suspense>
      {/* Reads the URL (second step). The page also reads the session, so Next renders this on the server
          with the real search params: a reload of the second step shows it directly. */}
      <Suspense fallback={<AuthCardLoading label={text.loading} />}>
        <LoginFlow
          text={text}
          accountHref={accountHref}
          loginHref={localizedPath(locale, "/login")}
          forgotPasswordHref={localizedPath(locale, "/forgot-password")}
          resendCooldownSeconds={RESEND_COOLDOWN_SECONDS}
        />
      </Suspense>
    </>
  );
}
