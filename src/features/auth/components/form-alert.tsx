import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export type FormNoticeTone = "error" | "success";

export interface FormNotice {
  message: string;
  tone: FormNoticeTone;
}

/**
 * Form-level message (not designed in Figma). Errors are alerts, announced at once;
 * confirmations are polite status messages.
 */
export const FormAlert = ({ children, tone = "error" }: { children: ReactNode; tone?: FormNoticeTone }) => (
  <p
    role={tone === "error" ? "alert" : "status"}
    className={cn(
      "rounded-sm border px-m py-sm text-[length:var(--text-sx)] text-white",
      tone === "error" ? "border-danger/60 bg-danger-50" : "border-primary-300/60 bg-primary-400/20",
    )}
  >
    {children}
  </p>
);
