import { z } from "zod";

// The address a reset link was requested for, so "Renvoyer le lien" still works after a reload.
// Kept in sessionStorage (this tab only, cleared with it), never in the URL, to keep it out of history and logs.
const STORAGE_KEY = "stolos:password-reset-email";

const emailSchema = z.email();

export const savePendingResetEmail = (email: string): void => {
  try {
    window.sessionStorage.setItem(STORAGE_KEY, email);
  } catch {
    // Storage blocked: the resend button will send the user back to the form instead.
  }
};

export const readPendingResetEmail = (): string | null => {
  try {
    const value = window.sessionStorage.getItem(STORAGE_KEY);
    return emailSchema.safeParse(value).success ? value : null;
  } catch {
    return null;
  }
};

export const clearPendingResetEmail = (): void => {
  try {
    window.sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    // Storage blocked: nothing was saved.
  }
};
