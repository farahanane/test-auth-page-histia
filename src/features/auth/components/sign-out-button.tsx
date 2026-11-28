"use client";

import { reloadTo } from "@/lib/browser-navigation";
import { useSignOut } from "../hooks/use-auth-mutations";
import { FormAlert } from "./form-alert";
import { SubmitButton } from "./submit-button";

interface SignOutButtonProps {
  label: string;
  errorMessage: string;
  loginHref: string;
}

export const SignOutButton = ({ label, errorMessage, loginHref }: SignOutButtonProps) => {
  const signOut = useSignOut();

  return (
    <form
      className="flex flex-col gap-m"
      onSubmit={(event) => {
        event.preventDefault();
        // A full load, so no signed-in screen survives in the router cache or kept-alive routes.
        signOut.mutate(undefined, { onSuccess: () => reloadTo(loginHref) });
      }}
    >
      {signOut.isError && <FormAlert>{errorMessage}</FormAlert>}
      <SubmitButton isLoading={signOut.isPending || signOut.isSuccess}>{label}</SubmitButton>
    </form>
  );
};
