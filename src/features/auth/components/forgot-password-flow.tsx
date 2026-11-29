"use client";

import { useRouter } from "next/navigation";
import type { PasswordResetText } from "../auth-text";
import { ForgotPasswordForm } from "./forgot-password-form";
import { ResetLinkSent } from "./reset-link-sent";

interface ForgotPasswordFlowProps {
  text: PasswordResetText;
  /** From the URL (`?sent=1`), so the confirmation screen and its countdown survive a reload. */
  sent: boolean;
  loginHref: string;
  forgotPasswordHref: string;
  resetPasswordHref: string;
  resendCooldownSeconds: number;
}

export const ForgotPasswordFlow = ({
  text,
  sent,
  loginHref,
  forgotPasswordHref,
  resetPasswordHref,
  resendCooldownSeconds,
}: ForgotPasswordFlowProps) => {
  const router = useRouter();

  return sent ? (
    <ResetLinkSent
      text={text}
      loginHref={loginHref}
      resetPasswordHref={resetPasswordHref}
      resendCooldownSeconds={resendCooldownSeconds}
      onEmailMissing={() => router.replace(forgotPasswordHref)}
    />
  ) : (
    <ForgotPasswordForm
      text={text}
      loginHref={loginHref}
      resetPasswordHref={resetPasswordHref}
      resendCooldownSeconds={resendCooldownSeconds}
      onSent={() => router.replace("?sent=1")}
    />
  );
};
