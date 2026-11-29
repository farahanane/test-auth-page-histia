import { useCallback, useState } from "react";
import { type AuthErrorKind, getErrorKind } from "../lib/auth-error";
import { getCooldownStore } from "../lib/browser-cooldown-store";
import { useSendEmailCode } from "./use-auth-mutations";

interface EmailCodeSenderOptions {
  /** Server resend delay (README: 30 s), started after each successful send. */
  cooldownSeconds: number;
  onSent: () => void;
  /** The sign-in attempt behind the second step is gone. */
  onExpired: () => void;
}

export interface EmailCodeSender {
  send: () => void;
  isSending: boolean;
  /** The last request succeeded (shown as a confirmation). */
  wasSent: boolean;
  error: AuthErrorKind | null;
}

/** Sends the second-step email code and mirrors the server's resend cooldown (kept across reloads). */
export const useEmailCodeSender = ({ cooldownSeconds, onSent, onExpired }: EmailCodeSenderOptions): EmailCodeSender => {
  const mutation = useSendEmailCode();
  const { mutate } = mutation;
  const [error, setError] = useState<AuthErrorKind | null>(null);

  const send = useCallback(() => {
    setError(null);
    mutate(undefined, {
      onSuccess: () => {
        getCooldownStore().start("mfa-email-code", cooldownSeconds);
        onSent();
      },
      onError: (reason) => {
        const kind = getErrorKind(reason);
        if (kind.type === "rateLimited" && kind.retryAfterSeconds !== null) {
          // The previous code is still valid: only show how long to wait.
          getCooldownStore().start("mfa-email-code", kind.retryAfterSeconds);
        } else if (kind.type === "twoFactorExpired") {
          onExpired();
        } else {
          setError(kind);
        }
      },
    });
  }, [mutate, cooldownSeconds, onSent, onExpired]);

  return { send, isSending: mutation.isPending, wasSent: mutation.isSuccess, error };
};
