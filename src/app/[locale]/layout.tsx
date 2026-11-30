import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { IntlayerProvider } from "next-intlayer/server";
import { AppDocument } from "@/components/layout/app-document";
import { QueryProvider } from "@/components/providers/query-provider";
import { isAppLocale } from "@/i18n/locale";

export { generateStaticParams } from "next-intlayer";

export const metadata: Metadata = {
  title: "Stolos",
};

// The screens are sized in rem from the Figma 1920×1080 frames (about 64rem tall in all). The root size follows
// the window height so the whole layout shrinks proportionally in a browser window (toolbars, taskbar, laptop
// scaling) instead of overflowing: 16px from ~1024px of height, down to 12px so text stays readable.
const FIT_TO_WINDOW_HEIGHT = "[font-size:clamp(12px,calc(100vh/64),16px)]";

export default async function LocaleLayout({ children, params }: LayoutProps<"/[locale]">) {
  const { locale } = await params;
  if (!isAppLocale(locale)) notFound();

  return (
    <AppDocument lang={locale} className={FIT_TO_WINDOW_HEIGHT}>
      <IntlayerProvider locale={locale}>
        <QueryProvider>{children}</QueryProvider>
      </IntlayerProvider>
    </AppDocument>
  );
}
