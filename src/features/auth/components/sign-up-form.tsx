"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { PasswordInput } from "@/components/ui/password-input";
import type { LoginText } from "../auth-text";
import { useAuthFormAlert } from "../hooks/use-auth-form-alert";
import { useSignUp } from "../hooks/use-auth-mutations";
import { getErrorKind } from "../lib/auth-error";
import { getFieldErrorMessage } from "../lib/field-error-message";
import { type SignUpValues, signUpSchema } from "../lib/schemas";
import { FormAlert } from "./form-alert";
import { SubmitButton } from "./submit-button";
import { TextField } from "./text-field";

interface SignUpFormProps {
  text: LoginText;
  onSignedUp: () => void;
}

export const SignUpForm = ({ text, onSignedUp }: SignUpFormProps) => {
  const form = useForm<SignUpValues>({
    resolver: zodResolver(signUpSchema),
    defaultValues: { email: "", password: "", confirmPassword: "" },
  });
  const signUp = useSignUp();
  const alert = useAuthFormAlert("sign-up", text.errors);
  const { errors } = form.formState;
  const visibilityLabels = { show: text.fields.showPassword, hide: text.fields.hidePassword };

  const submit = ({ email, password }: SignUpValues) => {
    alert.clear();
    signUp.mutate(
      { email, password },
      {
        onSuccess: () => {
          form.reset();
          onSignedUp();
        },
        onError: (error) => {
          const kind = getErrorKind(error);
          if (kind.type === "emailTaken") form.setError("email", { message: kind.type }, { shouldFocus: true });
          else if (kind.type === "passwordTooShort" || kind.type === "passwordTooLong")
            form.setError("password", { message: kind.type }, { shouldFocus: true });
          else alert.report(kind);
        },
      },
    );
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
          autoComplete="new-password"
          visibilityLabels={visibilityLabels}
          errorMessage={getFieldErrorMessage(errors.password?.message, text)}
          {...form.register("password")}
        />
        <PasswordInput
          label={text.fields.confirmPassword}
          autoComplete="new-password"
          visibilityLabels={visibilityLabels}
          errorMessage={getFieldErrorMessage(errors.confirmPassword?.message, text)}
          {...form.register("confirmPassword")}
        />
      </div>
      {alert.message && <FormAlert>{alert.message}</FormAlert>}
      <SubmitButton isLoading={signUp.isPending} disabled={alert.isBlocked}>
        {text.signUp.submit}
      </SubmitButton>
    </form>
  );
};
