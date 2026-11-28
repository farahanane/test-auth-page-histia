import { Loader2 } from "lucide-react";
import { type ReactNode, useId } from "react";
import { cn } from "@/lib/utils";

const cardClassName = "glassmorphism w-full max-w-[37.125rem] rounded-m px-[clamp(1.5rem,4vw,3rem)] py-4xl";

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
        {subtitle && <p className="text-s text-white/80">{subtitle}</p>}
      </header>
      <div className="mt-2xl">{children}</div>
    </section>
  );
};

/** Placeholder card while a server check (the session) is streaming in. */
export const AuthCardLoading = ({ label }: { label: string }) => (
  <div role="status" className={cn(cardClassName, "flex flex-col items-center gap-m text-white/80")}>
    <Loader2 aria-hidden="true" className="size-8 animate-spin motion-reduce:animate-none" />
    <span className="text-s">{label}</span>
  </div>
);
