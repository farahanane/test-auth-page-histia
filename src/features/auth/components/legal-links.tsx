import type { LoginText } from "../auth-text";

/** Footer of the sign-in / sign-up card. No target pages exist yet (ASSUME-10). */
export const LegalLinks = ({ text }: { text: LoginText["legal"] }) => (
  <nav aria-label={text.label} className="flex items-center justify-center gap-s text-xs text-white/60">
    <a href="#" className="hover:text-white">
      {text.terms}
    </a>
    <span aria-hidden="true">|</span>
    <a href="#" className="hover:text-white">
      {text.privacy}
    </a>
  </nav>
);
