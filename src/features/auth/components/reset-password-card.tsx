"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { PasswordInput } from "@/components/ui/password-input";
import type { PasswordResetText } from "../auth-text";
import { useResetPassword } from "../hooks/use-auth-mutations";
import { type AuthErrorKind, getErrorKind } from "../lib/auth-error";
import { getAuthErrorMessage } from "../lib/auth-error-message";
import { getFieldErrorMessage } from "../lib/field-error-message";
import { clearPendingResetEmail } from "../lib/pending-reset-email";
import { type ResetPasswordValues, resetPasswordSchema } from "../lib/schemas";
import { AuthCard } from "./auth-card";
import { CardLink } from "./card-link";
import { FormAlert } from "./form-alert";
import { SubmitButton } from "./submit-button";

interface ResetPasswordCardProps {
  text: PasswordResetText;
  /** Token from the link; `null` when the link was refused on arrival (`?error=INVALID_TOKEN`) or is malformed. */
  token: string | null;
  loginHref: string;
  forgotPasswordHref: string;
}

export const ResetPasswordCard = ({ text, token, loginHref, forgotPasswordHref }: ResetPasswordCardProps) => {
  const [isLinkRefused, setIsLinkRefused] = useState(false);

  if (!token || isLinkRefused) {
    return (
      <AuthCard title={text.invalidLink.title} subtitle={text.invalidLink.description}>
        <div className="flex flex-col gap-2xl">
          <CardLink href={forgotPasswordHref} appearance="primary">
            {text.invalidLink.requestNewLink}
          </CardLink>
          <CardLink href={loginHref}>{text.backToSignIn}</CardLink>
        </div>
      </AuthCard>
    );
  }

  return (
    <AuthCard title={text.reset.title} subtitle={text.reset.subtitle}>
      <ResetPasswordForm
        text={text}
        token={token}
        loginHref={loginHref}
        onLinkRefused={() => setIsLinkRefused(true)}
      />
    </AuthCard>
  );
};

interface ResetPasswordFormProps {
  text: PasswordResetText;
  token: string;
  loginHref: string;
  onLinkRefused: () => void;
}

const ResetPasswordForm = ({ text, token, loginHref, onLinkRefused }: ResetPasswordFormProps) => {
  const router = useRouter();
  const form = useForm<ResetPasswordValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { newPassword: "", confirmPassword: "" },
  });
  const reset = useResetPassword();
  const [error, setError] = useState<AuthErrorKind | null>(null);
  const { errors } = form.formState;
  const visibilityLabels = { show: text.fields.showPassword, hide: text.fields.hidePassword };

  const submit = ({ newPassword }: ResetPasswordValues) => {
    setError(null);
    reset.mutate(
      { newPassword, token },
      {
        onSuccess: () => {
          clearPendingResetEmail();
          router.replace(`${loginHref}?reset=done`);
        },
        onError: (reason) => {
          const kind = getErrorKind(reason);
          if (kind.type === "invalidToken") onLinkRefused();
          else if (kind.type === "passwordTooShort" || kind.type === "passwordTooLong")
            form.setError("newPassword", { message: kind.type }, { shouldFocus: true });
          else setError(kind);
        },
      },
    );
  };

  return (
    <form noValidate onSubmit={form.handleSubmit(submit)} className="flex flex-col gap-2xl">
      <div className="flex flex-col gap-m">
        <PasswordInput
          label={text.reset.newPassword}
          autoComplete="new-password"
          visibilityLabels={visibilityLabels}
          errorMessage={getFieldErrorMessage(errors.newPassword?.message, text)}
          {...form.register("newPassword")}
        />
        <PasswordInput
          label={text.fields.confirmPassword}
          autoComplete="new-password"
          visibilityLabels={visibilityLabels}
          errorMessage={getFieldErrorMessage(errors.confirmPassword?.message, text)}
          {...form.register("confirmPassword")}
        />
      </div>
      {error && <FormAlert>{getAuthErrorMessage(error, text.errors)}</FormAlert>}
      <SubmitButton isLoading={reset.isPending || reset.isSuccess}>{text.reset.submit}</SubmitButton>
      <CardLink href={loginHref}>{text.backToSignIn}</CardLink>
    </form>
  );
};
