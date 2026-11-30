import { cn } from "@/lib/utils";
import type { LoginText } from "../auth-text";

interface LegalLinksProps {
  text: LoginText["legal"];
  className?: string;
}

/** Footer of the sign-in / sign-up card. No target pages exist yet (ASSUME-10). */
export const LegalLinks = ({ text, className }: LegalLinksProps) => (
  <nav aria-label={text.label} className={cn("flex items-center justify-center gap-sm text-sx", className)}>
    <a href="#" className="text-white hover:text-primary-100">
      {text.terms}
    </a>
    <span aria-hidden="true" className="text-white/40">
      |
    </span>
    <a href="#" className="text-white hover:text-primary-100">
      {text.privacy}
    </a>
  </nav>
);
