"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useState } from "react";
import type { LoginText } from "../auth-text";
import type { TwoFactorMethod } from "../lib/two-factor-methods";
import { readTwoFactorStep, type TwoFactorRestartReason, twoFactorStepSearch } from "../lib/two-factor-step";
import { LoginCard } from "./login-card";
import { TwoFactorCard } from "./two-factor-card";

interface LoginFlowProps {
  text: LoginText;
  accountHref: string;
  loginHref: string;
  forgotPasswordHref: string;
  resendCooldownSeconds: number;
}

/** The login page: sign-in / sign-up, then the second step, which the URL keeps across reloads. */
export const LoginFlow = ({ text, accountHref, loginHref, forgotPasswordHref, resendCooldownSeconds }: LoginFlowProps) => {
  const router = useRouter();
  const step = readTwoFactorStep(useSearchParams());
  const [notice, setNotice] = useState<string>();

  const goToAccount = useCallback(() => router.replace(accountHref), [router, accountHref]);

  const openTwoFactorStep = (methods: TwoFactorMethod[]) => {
    setNotice(undefined);
    router.replace(twoFactorStepSearch({ methods, emailCodeSent: false }));
  };

  const methods = step?.methods;
  const rememberEmailCodeSent = useCallback(() => {
    if (methods) router.replace(twoFactorStepSearch({ methods, emailCodeSent: true }));
  }, [router, methods]);

  const restart = useCallback(
    (reason: TwoFactorRestartReason) => {
      setNotice(text.restartNotices[reason]);
      router.replace(loginHref);
    },
    [router, loginHref, text.restartNotices],
  );

  if (step) {
    return (
      <TwoFactorCard
        text={text}
        methods={step.methods}
        emailCodeSent={step.emailCodeSent}
        resendCooldownSeconds={resendCooldownSeconds}
        onEmailCodeSent={rememberEmailCodeSent}
        onVerified={goToAccount}
        onRestart={restart}
      />
    );
  }

  return (
    <LoginCard
      text={text}
      forgotPasswordHref={forgotPasswordHref}
      notice={notice}
      onSignedIn={goToAccount}
      onTwoFactorRequired={openTwoFactorStep}
    />
  );
};
