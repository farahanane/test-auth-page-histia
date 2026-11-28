import type { ReactNode } from "react";

/** Form-level error (not designed in Figma): announced when it appears. */
export const FormAlert = ({ children }: { children: ReactNode }) => (
  <p role="alert" className="rounded-sm border border-danger/60 bg-danger-50 px-m py-sm text-sx text-white">
    {children}
  </p>
);
