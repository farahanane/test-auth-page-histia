"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { PasswordInput } from "@/components/ui/password-input";
import type { LoginText } from "../auth-text";
import { useAuthFormAlert } from "../hooks/use-auth-form-alert";
import { useSignIn } from "../hooks/use-auth-mutations";
import { getErrorKind } from "../lib/auth-error";
import { getFieldErrorMessage } from "../lib/field-error-message";
import { type SignInValues, signInSchema } from "../lib/schemas";
import type { TwoFactorMethod } from "../lib/two-factor-methods";
import { FormAlert, type FormNotice } from "./form-alert";
import { SubmitButton } from "./submit-button";
import { TextField } from "./text-field";

interface SignInFormProps {
  text: LoginText;
  forgotPasswordHref: string;
  notice?: FormNotice;
  onSignedIn: () => void;
  onTwoFactorRequired: (methods: TwoFactorMethod[]) => void;
}

export const SignInForm = ({ text, forgotPasswordHref, notice, onSignedIn, onTwoFactorRequired }: SignInFormProps) => {
  const form = useForm<SignInValues>({
    resolver: zodResolver(signInSchema),
    defaultValues: { email: "", password: "" },
  });
  const signIn = useSignIn();
  const alert = useAuthFormAlert("sign-in", text.errors);
  const [isNoticeVisible, setIsNoticeVisible] = useState(true);
  const { errors } = form.formState;
  const visibleNotice = !alert.message && isNoticeVisible ? notice : undefined;

  const submit = (values: SignInValues) => {
    alert.clear();
    setIsNoticeVisible(false);
    signIn.mutate(values, {
      onSuccess: (outcome) => {
        if (outcome.status === "twoFactorRequired") {
          onTwoFactorRequired(outcome.methods);
          return;
        }
        // The page may be kept alive after navigation: do not leave the password in it.
        form.reset();
        onSignedIn();
      },
      onError: (error) => alert.report(getErrorKind(error)),
    });
  };

  return (
    <form noValidate onSubmit={form.handleSubmit(submit)} className="flex flex-col gap-2xl">
      <div className="flex flex-col gap-m">
        <TextField
          label={text.fields.email}
          type="email"
          autoComplete="email"
          errorMessage={getFieldErrorMessage(errors.email?.message, text)}
          {...form.register("email")}
        />
        <PasswordInput
          label={text.fields.password}
          autoComplete="current-password"
          visibilityLabels={{ show: text.fields.showPassword, hide: text.fields.hidePassword }}
          errorMessage={getFieldErrorMessage(errors.password?.message, text)}
          {...form.register("password")}
        />
        <Button asChild variant="ghostDark" className="mt-s self-start font-medium">
          <Link href={forgotPasswordHref}>{text.signIn.forgotPassword}</Link>
        </Button>
      </div>
      {alert.message && <FormAlert>{alert.message}</FormAlert>}
      {visibleNotice && <FormAlert tone={visibleNotice.tone}>{visibleNotice.message}</FormAlert>}
      <SubmitButton isLoading={signIn.isPending} disabled={alert.isBlocked}>
        {text.signIn.submit}
      </SubmitButton>
    </form>
  );
};
