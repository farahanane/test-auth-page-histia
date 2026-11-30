import { StolosLogo } from "@/components/brand/stolos-logo";
import type { AppLocale } from "@/i18n/locale";
import type { ResetEmailText } from "../email-text";

interface ResetPasswordEmailProps {
  text: ResetEmailText;
  href: string;
  locale: AppLocale;
}

/** The reset email as designed in Figma (violet frame, dark card), rendered as a page: no real email is sent. */
export const ResetPasswordEmail = ({ text, href, locale }: ResetPasswordEmailProps) => (
  <article
    lang={locale}
    className="mx-auto flex w-full max-w-[45rem] flex-col items-center gap-xl bg-[linear-gradient(160deg,#4a3f8c_0%,#2a2352_45%,#1b1631_100%)] px-m pt-3xl pb-2xl"
  >
    <header className="flex items-center gap-s">
      <StolosLogo label="Stolos" className="size-7" />
      <span className="text-ms font-semibold">Stolos</span>
    </header>

    <div className="relative w-full max-w-[32.5rem] overflow-hidden rounded-m border border-white/8 bg-[linear-gradient(180deg,#1a1730_0%,#0f0d1c_100%)] px-[clamp(1.5rem,5vw,3rem)] pt-3xl pb-4xl text-center shadow-[0_8px_24px_rgb(0_0_0/0.35)]">
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-3xl left-1/2 -translate-x-1/2 opacity-10">
        <StolosLogo label="" className="size-44" />
      </div>
      <div className="relative flex flex-col items-center gap-3xl">
        <h1 className="text-m font-semibold">{text.title}</h1>
        <a
          href={href}
          className="rounded-xs bg-primary-400 px-xl py-sm text-s text-white hover:bg-primary-300 focus-visible:outline focus-visible:outline-white/60"
        >
          {text.button}
        </a>
        <div className="flex flex-col gap-m">
          <p className="text-s leading-relaxed text-white/75">{text.intro}</p>
          <p className="text-sx text-white/45">{text.ignore}</p>
        </div>
        <p className="flex flex-col gap-xs text-xs text-white/50">
          {text.fallback}
          <a href={href} className="break-all text-primary hover:underline">
            {href}
          </a>
        </p>
      </div>
    </div>

    <footer className="text-center text-sx text-white/50">{text.footer}</footer>
  </article>
);
