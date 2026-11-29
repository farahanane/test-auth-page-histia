import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthCardLoading } from "@/features/auth/components/auth-card";
import { ResetPasswordCard } from "@/features/auth/components/reset-password-card";
import { getPasswordResetText } from "@/features/auth/get-password-reset-text";
import { resetTokenSchema } from "@/features/auth/lib/schemas";
import { getAppLocale } from "@/i18n/app-locale";
import { localizedPath } from "@/i18n/locale";

// The URL carries the reset token: never send it to another site as a referrer, never index the page.
export const metadata: Metadata = { referrer: "no-referrer", robots: { index: false } };

type ResetPasswordCardProps = Omit<Parameters<typeof ResetPasswordCard>[0], "token">;

/** Better-Auth redirects here with `?token=…`, or with `?error=INVALID_TOKEN` when the link is dead. */
const ResetPasswordStep = async ({
  searchParams,
  ...props
}: ResetPasswordCardProps & { searchParams: PageProps<"/[locale]/reset-password">["searchParams"] }) => {
  const { token, error } = await searchParams;
  const parsedToken = resetTokenSchema.safeParse(token);
  return <ResetPasswordCard {...props} token={!error && parsedToken.success ? parsedToken.data : null} />;
};

export default async function ResetPasswordPage({ searchParams }: PageProps<"/[locale]/reset-password">) {
  const locale = await getAppLocale();
  const text = getPasswordResetText(locale);

  return (
    <Suspense fallback={<AuthCardLoading label={text.loading} />}>
      <ResetPasswordStep
        searchParams={searchParams}
        text={text}
        loginHref={localizedPath(locale, "/login")}
        forgotPasswordHref={localizedPath(locale, "/forgot-password")}
      />
    </Suspense>
  );
}
