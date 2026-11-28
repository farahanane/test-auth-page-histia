import { redirect } from "next/navigation";
import { formatMessage } from "@/i18n/format-message";
import type { AccountText } from "../auth-text";
import { getCurrentUser } from "../server/current-user";
import { AuthCard } from "./auth-card";
import { SignOutButton } from "./sign-out-button";

interface AccountCardProps {
  text: AccountText;
  loginHref: string;
}

/** Server Component: the session is checked on the server on every request; no session → login page. */
export const AccountCard = async ({ text, loginHref }: AccountCardProps) => {
  const user = await getCurrentUser();
  if (!user) redirect(loginHref);

  return (
    <AuthCard title={text.title} subtitle={formatMessage(text.greeting, { name: user.name })}>
      <div className="flex flex-col gap-2xl">
        <dl className="flex flex-col gap-xs rounded-sm bg-black/10 px-m py-sm">
          <dt className="text-xs text-white/60">{text.emailLabel}</dt>
          <dd className="text-s break-all">{user.email}</dd>
        </dl>
        <SignOutButton label={text.signOut} errorMessage={text.signOutError} loginHref={loginHref} />
      </div>
    </AuthCard>
  );
};
