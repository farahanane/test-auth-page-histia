"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import type { LoginText } from "../auth-text";
import { useVerifyRecoveryCode } from "../hooks/use-auth-mutations";
import { type AuthErrorKind, getErrorKind } from "../lib/auth-error";
import { getAuthErrorMessage } from "../lib/auth-error-message";
import { getFieldErrorMessage } from "../lib/field-error-message";
import { type RecoveryCodeInput, type RecoveryCodeValues, recoveryCodeSchema } from "../lib/schemas";
import type { TwoFactorRestartReason } from "../lib/two-factor-step";
import { FormAlert } from "./form-alert";
import { SubmitButton } from "./submit-button";
import { TextField } from "./text-field";

interface RecoveryCodeFormProps {
  text: Pick<LoginText, "twoFactor" | "validation" | "errors">;
  onVerified: () => void;
  onRestart: (reason: TwoFactorRestartReason) => void;
  onUseVerificationCode: () => void;
}

export const RecoveryCodeForm = ({ text, onVerified, onRestart, onUseVerificationCode }: RecoveryCodeFormProps) => {
  const { recovery } = text.twoFactor;
  const form = useForm<RecoveryCodeInput, unknown, RecoveryCodeValues>({
    resolver: zodResolver(recoveryCodeSchema),
    defaultValues: { code: "" },
  });
  const verify = useVerifyRecoveryCode();
  const [error, setError] = useState<AuthErrorKind | null>(null);
  const { setFocus } = form;

  useEffect(() => setFocus("code"), [setFocus]);

  const submit = ({ code }: RecoveryCodeValues) => {
    setError(null);
    verify.mutate(code, {
      onSuccess: onVerified,
      onError: (reason) => {
        const kind = getErrorKind(reason);
        if (kind.type === "twoFactorExpired") onRestart("expired");
        else if (kind.type === "tooManyCodeAttempts") onRestart("tooManyAttempts");
        else if (kind.type === "invalidRecoveryCode") form.setError("code", { message: kind.type }, { shouldFocus: true });
        else setError(kind);
      },
    });
  };

  return (
    <form noValidate onSubmit={form.handleSubmit(submit)} className="flex flex-col gap-xl">
      <p className="text-center text-s text-white/80">{recovery.instructions}</p>
      <div className="flex flex-col gap-s">
        <TextField
          label={recovery.label}
          autoComplete="one-time-code"
          autoCapitalize="none"
          spellCheck={false}
          errorMessage={getFieldErrorMessage(form.formState.errors.code?.message, text)}
          {...form.register("code")}
        />
        <p className="text-sx text-white/60">{recovery.hint}</p>
      </div>
      {error && <FormAlert>{getAuthErrorMessage(error, text.errors)}</FormAlert>}
      <SubmitButton isLoading={verify.isPending || verify.isSuccess}>{recovery.submit}</SubmitButton>
      <Button type="button" variant="ghostDark" className="self-center" onClick={onUseVerificationCode}>
        {recovery.useVerificationCode}
      </Button>
    </form>
  );
};
