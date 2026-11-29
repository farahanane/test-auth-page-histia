import { useMutation } from "@tanstack/react-query";
import {
  sendEmailCode,
  signInWithEmail,
  signOut,
  signUpWithEmail,
  verifyRecoveryCode,
  verifyTwoFactorCode,
} from "../lib/auth-requests";

export const useSignIn = () => useMutation({ mutationFn: signInWithEmail });

export const useSignUp = () => useMutation({ mutationFn: signUpWithEmail });

export const useSignOut = () => useMutation({ mutationFn: signOut });

export const useSendEmailCode = () => useMutation({ mutationFn: sendEmailCode });

export const useVerifyTwoFactorCode = () => useMutation({ mutationFn: verifyTwoFactorCode });

export const useVerifyRecoveryCode = () => useMutation({ mutationFn: verifyRecoveryCode });
