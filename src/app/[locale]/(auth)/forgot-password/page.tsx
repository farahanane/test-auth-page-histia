import { Suspense } from "react";
import { AuthCardLoading } from "@/features/auth/components/auth-card";
import { ForgotPasswordFlow } from "@/features/auth/components/forgot-password-flow";
import { getPasswordResetText } from "@/features/auth/get-password-reset-text";
import { getAppLocale } from "@/i18n/app-locale";
import { localizedPath } from "@/i18n/locale";
import { RESEND_COOLDOWN_SECONDS } from "@/lib/auth";

type ForgotPasswordFlowProps = Omit<Parameters<typeof ForgotPasswordFlow>[0], "sent">;

/** `?sent=1` is read on the server, so a reload of the confirmation screen shows it directly. */
const ForgotPasswordStep = async ({
  searchParams,
  ...props
}: ForgotPasswordFlowProps & { searchParams: PageProps<"/[locale]/forgot-password">["searchParams"] }) => {
  const { sent } = await searchParams;
  return <ForgotPasswordFlow {...props} sent={sent === "1"} />;
};

export default async function ForgotPasswordPage({ searchParams }: PageProps<"/[locale]/forgot-password">) {
  const locale = await getAppLocale();
  const text = getPasswordResetText(locale);

  return (
    <Suspense fallback={<AuthCardLoading label={text.loading} />}>
      <ForgotPasswordStep
        searchParams={searchParams}
        text={text}
        loginHref={localizedPath(locale, "/login")}
        forgotPasswordHref={localizedPath(locale, "/forgot-password")}
        resetPasswordHref={localizedPath(locale, "/reset-password")}
        resendCooldownSeconds={RESEND_COOLDOWN_SECONDS}
      />
    </Suspense>
  );
}
