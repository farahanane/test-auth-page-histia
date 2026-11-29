import { StolosLogo } from "@/components/brand/stolos-logo";
import type { AppLocale } from "@/i18n/locale";
import type { ResetEmailText } from "../email-text";

interface ResetPasswordEmailProps {
  text: ResetEmailText;
  href: string;
  locale: AppLocale;
}

/** The reset email as designed in Figma, rendered as a page (no real email is sent). */
export const ResetPasswordEmail = ({ text, href, locale }: ResetPasswordEmailProps) => (
  <article lang={locale} className="mx-auto flex w-full max-w-[37.5rem] flex-col gap-xl rounded-m bg-white p-[clamp(1.5rem,5vw,3rem)] text-[#211c40] shadow-lg">
    <header className="flex items-center gap-s">
      <StolosLogo label="Stolos" className="size-10" />
      <span className="text-ms font-semibold">Stolos</span>
    </header>
    <h1 className="text-m font-semibold">{text.title}</h1>
    <p className="text-s leading-6">{text.intro}</p>
    <a
      href={href}
      className="self-start rounded-sm bg-primary-400 px-xl py-sm text-s font-semibold text-white hover:bg-primary-500"
    >
      {text.button}
    </a>
    <p className="text-sx leading-5 text-[#211c40]/70">{text.ignore}</p>
    <p className="flex flex-col gap-xs text-sx leading-5 text-[#211c40]/70">
      {text.fallback}
      <a href={href} className="break-all text-primary-400 underline">
        {href}
      </a>
    </p>
    <footer className="border-t border-[#211c40]/10 pt-m text-xs text-[#211c40]/60">{text.footer}</footer>
  </article>
);
