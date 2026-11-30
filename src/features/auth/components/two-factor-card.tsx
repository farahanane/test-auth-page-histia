"use client";

import { useCallback, useEffect, useEffectEvent, useRef, useState } from "react";
import type { LoginText } from "../auth-text";
import { useEmailCodeSender } from "../hooks/use-email-code-sender";
import { getCooldownStore } from "../lib/browser-cooldown-store";
import { getTwoFactorMode, type TwoFactorMethod } from "../lib/two-factor-methods";
import type { TwoFactorRestartReason } from "../lib/two-factor-step";
import { AuthCard } from "./auth-card";
import { RecoveryCodeForm } from "./recovery-code-form";
import { TwoFactorCodeStep } from "./two-factor-code-step";

interface TwoFactorCardProps {
  text: LoginText;
  /** Methods of the account, as returned by sign-in. */
  methods: TwoFactorMethod[];
  emailCodeSent: boolean;
  resendCooldownSeconds: number;
  /** App + email: an email code was requested, from now on a typed code may be either. */
  onEmailCodeSent: () => void;
  onVerified: () => void;
  onRestart: (reason: TwoFactorRestartReason) => void;
}

/** Second step: the screen adapts to the account's methods; a recovery code can be used instead. */
export const TwoFactorCard = ({
  text,
  methods,
  emailCodeSent,
  resendCooldownSeconds,
  onEmailCodeSent,
  onVerified,
  onRestart,
}: TwoFactorCardProps) => {
  const mode = getTwoFactorMode(methods);
  const [view, setView] = useState<"code" | "recovery">("code");

  const handleSent = useCallback(() => {
    if (mode === "appAndEmail") onEmailCodeSent();
  }, [mode, onEmailCodeSent]);
  const handleExpired = useCallback(() => onRestart("expired"), [onRestart]);
  const emailCode = useEmailCodeSender({
    cooldownSeconds: resendCooldownSeconds,
    onSent: handleSent,
    onExpired: handleExpired,
  });

  // Email only: a code is sent on arrival, once per screen (also under Strict Mode), and not while
  // the previous one is still in its cooldown (after a reload), since that code is still valid.
  const hasAutoSent = useRef(false);
  const sendOnArrival = useEffectEvent(() => {
    if (getCooldownStore().getRemainingSeconds("mfa-email-code") === 0) emailCode.send();
  });
  useEffect(() => {
    if (mode !== "email" || hasAutoSent.current) return;
    hasAutoSent.current = true;
    sendOnArrival();
  }, [mode]);

  return (
    <AuthCard title={view === "code" ? text.twoFactor.title : text.twoFactor.recovery.title}>
      {view === "code" ? (
        <TwoFactorCodeStep
          text={text}
          mode={mode}
          emailCodeSent={emailCodeSent}
          emailCode={emailCode}
          onVerified={onVerified}
          onRestart={onRestart}
          onUseRecoveryCode={() => setView("recovery")}
        />
      ) : (
        <RecoveryCodeForm
          text={text}
          onVerified={onVerified}
          onRestart={onRestart}
          onUseVerificationCode={() => setView("code")}
        />
      )}
    </AuthCard>
  );
};
