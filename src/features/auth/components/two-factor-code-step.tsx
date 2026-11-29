"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { formatMessage } from "@/i18n/format-message";
import type { LoginText } from "../auth-text";
import type { EmailCodeSender } from "../hooks/use-email-code-sender";
import { useVerifyTwoFactorCode } from "../hooks/use-auth-mutations";
import { type AuthErrorKind, getErrorKind } from "../lib/auth-error";
import { getAuthErrorMessage } from "../lib/auth-error-message";
import { getVerifiers, type TwoFactorMode } from "../lib/two-factor-methods";
import type { TwoFactorRestartReason } from "../lib/two-factor-step";
import { CodeInput } from "./code-input";
import { ResendButton } from "./resend-button";

interface TwoFactorCodeStepProps {
  text: Pick<LoginText, "twoFactor" | "errors">;
  mode: TwoFactorMode;
  emailCodeSent: boolean;
  emailCode: EmailCodeSender;
  onVerified: () => void;
  onRestart: (reason: TwoFactorRestartReason) => void;
  onUseRecoveryCode: () => void;
}

export const TwoFactorCodeStep = ({
  text,
  mode,
  emailCodeSent,
  emailCode,
  onVerified,
  onRestart,
  onUseRecoveryCode,
}: TwoFactorCodeStepProps) => {
  const { twoFactor } = text;
  const verify = useVerifyTwoFactorCode();
  const [verifyError, setVerifyError] = useState<AuthErrorKind | null>(null);
  // Remounting the boxes clears them and puts the focus back on the first one.
  const [attempt, setAttempt] = useState(0);

  const submitCode = (code: string) => {
    setVerifyError(null);
    verify.mutate(
      { code, verifiers: getVerifiers(mode, { emailCodeSent }) },
      {
        onSuccess: onVerified,
        onError: (reason) => {
          const kind = getErrorKind(reason);
          if (kind.type === "twoFactorExpired") return onRestart("expired");
          // App code: after 5 failures Better-Auth drops the sign-in attempt. Email code: a new code is enough.
          if (kind.type === "tooManyCodeAttempts" && mode !== "email") return onRestart("tooManyAttempts");
          setVerifyError(kind);
          setAttempt((count) => count + 1);
        },
      },
    );
  };

  const error = verifyError ?? emailCode.error;
  const canUseEmail = mode !== "app";
  const emailButtonLabel = mode === "email" || emailCodeSent ? twoFactor.resendEmailCode : twoFactor.sendEmailCode;

  return (
    <div className="flex flex-col items-center gap-xl">
      <CodeInput
        key={attempt}
        label={twoFactor.codeLabel}
        digitLabel={(position) => formatMessage(twoFactor.digitLabel, { position })}
        onComplete={submitCode}
        disabled={verify.isPending || verify.isSuccess}
        errorMessage={error ? getAuthErrorMessage(error, text.errors) : undefined}
        autoFocus
      />
      <div className="flex flex-wrap items-center justify-center gap-x-xl gap-y-s">
        <Button type="button" variant="ghostDark" onClick={onUseRecoveryCode}>
          {twoFactor.useRecoveryCode}
        </Button>
        {canUseEmail && (
          <ResendButton
            action="mfa-email-code"
            onResend={emailCode.send}
            isPending={emailCode.isSending}
            formatCountdown={(seconds) => formatMessage(twoFactor.countdown, { seconds })}
          >
            {emailButtonLabel}
          </ResendButton>
        )}
      </div>
      {canUseEmail && emailCode.wasSent && (
        <p role="status" className="text-center text-sx text-white/80">
          {twoFactor.emailCodeSent}
        </p>
      )}
      <p className="text-center text-s text-white/80">{twoFactor.instructions[mode]}</p>
    </div>
  );
};
