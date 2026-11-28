import { useCallback, useState } from "react";
import type { AuthErrorKind } from "../lib/auth-error";
import { type AuthErrorMessages, getAuthErrorMessage } from "../lib/auth-error-message";
import type { CooldownAction } from "../lib/cooldown-store";
import { useCooldown } from "./use-cooldown";

/**
 * Form-level error of an auth form. A 429 with a delay blocks the form and counts down (kept across
 * reloads by the cooldown store); other errors show their message until the next attempt.
 */
export const useAuthFormAlert = (action: CooldownAction, messages: AuthErrorMessages) => {
  const { remainingSeconds, isCoolingDown, start } = useCooldown(action);
  const [error, setError] = useState<AuthErrorKind | null>(null);

  const report = useCallback(
    (kind: AuthErrorKind) => {
      if (kind.type === "rateLimited" && kind.retryAfterSeconds !== null) {
        start(kind.retryAfterSeconds);
        setError(null);
        return;
      }
      setError(kind);
    },
    [start],
  );

  const clear = useCallback(() => setError(null), []);

  let message: string | null = null;
  if (isCoolingDown) message = getAuthErrorMessage({ type: "rateLimited", retryAfterSeconds: remainingSeconds }, messages);
  else if (error) message = getAuthErrorMessage(error, messages);

  return { message, isBlocked: isCoolingDown, report, clear };
};
