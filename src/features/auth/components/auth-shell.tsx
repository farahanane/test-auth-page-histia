import type { CSSProperties, ReactNode } from "react";
import { StolosLogo } from "@/components/brand/stolos-logo";

interface AuthShellProps {
  /** Translated accessible name of the logo. */
  logoLabel: string;
  /** Decorative layer behind the card (the company cards). */
  background?: ReactNode;
  children: ReactNode;
}

// Violet glows at the top and bottom centre of the Figma frames (colours and reach sampled from the 1920×1080 exports).
const backgroundStyle: CSSProperties = {
  backgroundColor: "#1d1836",
  backgroundImage: [
    "radial-gradient(ellipse 38% 42% at 50% 0%, rgb(110 98 180 / 0.68), rgb(110 98 180 / 0.25) 40%, transparent 72%)",
    "radial-gradient(ellipse 52% 38% at 50% 100%, rgb(118 104 200 / 0.66), rgb(118 104 200 / 0.25) 45%, transparent 75%)",
  ].join(", "),
};

/**
 * Layout shared by every auth screen: background, logo at the top, card centred below.
 * Spacing is in rem (Figma px / 16) so it scales with the root size set by the locale layout.
 * The bottom padding lifts the card so its centre sits where Figma puts it (y ≈ 605 of 1080).
 */
export const AuthShell = ({ logoLabel, background, children }: AuthShellProps) => (
  <div className="relative isolate flex min-h-dvh w-full flex-col items-center overflow-hidden">
    <div
      data-auth-background
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
      style={backgroundStyle}
    >
      {background}
    </div>
    {/* Below the 12px text floor (short laptop windows), only this decorative space keeps shrinking, with the height. */}
    <header className="pt-[min(6.25rem,9vh)]">
      <StolosLogo label={logoLabel} className="h-[min(10.75rem,15.5vh)] w-auto drop-shadow-[0_8px_24px_rgb(0_0_0/0.35)]" />
    </header>
    <main className="flex w-full flex-1 items-center justify-center px-m pt-xl pb-[min(9.25rem,11vh)]">
      {children}
    </main>
  </div>
);
