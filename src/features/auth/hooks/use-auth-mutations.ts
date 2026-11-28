import { useMutation } from "@tanstack/react-query";
import { signInWithEmail, signOut, signUpWithEmail } from "../lib/auth-requests";

export const useSignIn = () => useMutation({ mutationFn: signInWithEmail });

export const useSignUp = () => useMutation({ mutationFn: signUpWithEmail });

export const useSignOut = () => useMutation({ mutationFn: signOut });
