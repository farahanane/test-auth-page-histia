import { Loader2 } from "lucide-react";
import { type ReactNode, useId } from "react";
import { cn } from "@/lib/utils";

// Figma's card is a light veil over the page (lighter than the background, glows showing through),
// so the provided `glassmorphism` surface is used with a white tint instead of its default dark one.
const cardClassName =
  "glassmorphism w-full max-w-[37.125rem] rounded-m px-[clamp(1.5rem,4vw,3rem)] py-4xl [--glass-background:rgb(255_255_255/0.045)]";

interface AuthCardProps {
  title: ReactNode;
  subtitle?: ReactNode;
  children: ReactNode;
  className?: string;
}

/** The glass card of the Figma screens (594 px wide); a region named by its title. */
export const AuthCard = ({ title, subtitle, children, className }: AuthCardProps) => {
  const titleId = useId();

  return (
    <section aria-labelledby={titleId} className={cn(cardClassName, className)}>
      <header className="flex flex-col items-center gap-s text-center">
        <h1 id={titleId} className="text-lm font-semibold">
          {title}
        </h1>
        {subtitle && <p className="text-s font-light text-white/85">{subtitle}</p>}
      </header>
      <div className="mt-3xl">{children}</div>
    </section>
  );
};

/** Explanatory paragraph inside a card (e.g. under the code boxes). */
export const CardText = ({ children }: { children: ReactNode }) => (
  <p className="text-center text-s font-light text-white/90">{children}</p>
);

/** Placeholder card while a server check (the session) is streaming in. */
export const AuthCardLoading = ({ label }: { label: string }) => (
  <div role="status" className={cn(cardClassName, "flex flex-col items-center gap-m text-white/80")}>
    <Loader2 aria-hidden="true" className="size-8 animate-spin motion-reduce:animate-none" />
    <span className="text-s">{label}</span>
  </div>
);
