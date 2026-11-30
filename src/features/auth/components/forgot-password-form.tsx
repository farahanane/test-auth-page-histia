"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import type { PasswordResetText } from "../auth-text";
import { useAuthFormAlert } from "../hooks/use-auth-form-alert";
import { useRequestPasswordReset } from "../hooks/use-auth-mutations";
import { getErrorKind } from "../lib/auth-error";
import { getCooldownStore } from "../lib/browser-cooldown-store";
import { getFieldErrorMessage } from "../lib/field-error-message";
import { savePendingResetEmail } from "../lib/pending-reset-email";
import { type ForgotPasswordValues, forgotPasswordSchema } from "../lib/schemas";
import { AuthCard } from "./auth-card";
import { CardLink } from "./card-link";
import { FormAlert } from "./form-alert";
import { SubmitButton } from "./submit-button";
import { TextField } from "./text-field";

interface ForgotPasswordFormProps {
  text: PasswordResetText;
  loginHref: string;
  resetPasswordHref: string;
  resendCooldownSeconds: number;
  onSent: () => void;
}

export const ForgotPasswordForm = ({
  text,
  loginHref,
  resetPasswordHref,
  resendCooldownSeconds,
  onSent,
}: ForgotPasswordFormProps) => {
  const form = useForm<ForgotPasswordValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: "" },
  });
  const request = useRequestPasswordReset();
  const alert = useAuthFormAlert("password-reset", text.errors);

  const submit = ({ email }: ForgotPasswordValues) => {
    alert.clear();
    request.mutate(
      { email, redirectTo: resetPasswordHref },
      {
        onSuccess: () => {
          savePendingResetEmail(email);
          getCooldownStore().start("password-reset", resendCooldownSeconds);
          onSent();
        },
        onError: (error) => alert.report(getErrorKind(error)),
      },
    );
  };

  return (
    <AuthCard title={text.forgot.title} subtitle={text.forgot.subtitle}>
      <form noValidate onSubmit={form.handleSubmit(submit)} className="flex flex-col gap-2xl">
        <TextField
          label={text.fields.email}
          type="email"
          autoComplete="email"
          errorMessage={getFieldErrorMessage(form.formState.errors.email?.message, text)}
          {...form.register("email")}
        />
        {alert.message && <FormAlert>{alert.message}</FormAlert>}
        <SubmitButton isLoading={request.isPending || request.isSuccess} disabled={alert.isBlocked}>
          {text.forgot.submit}
        </SubmitButton>
        <CardLink href={loginHref}>{text.backToSignIn}</CardLink>
      </form>
    </AuthCard>
  );
};
