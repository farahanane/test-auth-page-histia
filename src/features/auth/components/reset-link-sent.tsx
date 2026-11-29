"use client";

import { useState } from "react";
import { formatMessage } from "@/i18n/format-message";
import type { PasswordResetText } from "../auth-text";
import { useRequestPasswordReset } from "../hooks/use-auth-mutations";
import { type AuthErrorKind, getErrorKind } from "../lib/auth-error";
import { getAuthErrorMessage } from "../lib/auth-error-message";
import { getCooldownStore } from "../lib/browser-cooldown-store";
import { readPendingResetEmail } from "../lib/pending-reset-email";
import { AuthCard } from "./auth-card";
import { CardLink } from "./card-link";
import { FormAlert } from "./form-alert";
import { ResendButton } from "./resend-button";

interface ResetLinkSentProps {
  text: PasswordResetText;
  loginHref: string;
  resetPasswordHref: string;
  resendCooldownSeconds: number;
  /** The address is no longer known (new tab, storage blocked): the user must type it again. */
  onEmailMissing: () => void;
}

/** "Check your inbox": the same neutral text whether the account exists or not. */
export const ResetLinkSent = ({
  text,
  loginHref,
  resetPasswordHref,
  resendCooldownSeconds,
  onEmailMissing,
}: ResetLinkSentProps) => {
  const request = useRequestPasswordReset();
  const [error, setError] = useState<AuthErrorKind | null>(null);

  const resend = () => {
    const email = readPendingResetEmail();
    if (!email) {
      onEmailMissing();
      return;
    }
    setError(null);
    request.mutate(
      { email, redirectTo: resetPasswordHref },
      {
        onSuccess: () => getCooldownStore().start("password-reset", resendCooldownSeconds),
        onError: (reason) => {
          const kind = getErrorKind(reason);
          if (kind.type === "rateLimited" && kind.retryAfterSeconds !== null) {
            getCooldownStore().start("password-reset", kind.retryAfterSeconds);
          } else {
            setError(kind);
          }
        },
      },
    );
  };

  return (
    <AuthCard title={text.sent.title} subtitle={text.sent.description}>
      <div className="flex flex-col items-center gap-xl">
        {request.isSuccess && <FormAlert tone="success">{text.sent.resent}</FormAlert>}
        {error && <FormAlert>{getAuthErrorMessage(error, text.errors)}</FormAlert>}
        <ResendButton
          action="password-reset"
          onResend={resend}
          isPending={request.isPending}
          formatCountdown={(seconds) => formatMessage(text.sent.countdown, { seconds })}
        >
          {text.sent.resend}
        </ResendButton>
        <CardLink href={loginHref}>{text.backToSignIn}</CardLink>
      </div>
    </AuthCard>
  );
};
