import { notFound, redirect } from "next/navigation";
import { isAppLocale, localizedPath } from "@/i18n/locale";

// This page only redirects to the login page, so it never renders UI to navigate to instantly.
export const instant = false;

export default async function LocaleHomePage({ params }: PageProps<"/[locale]">) {
  const { locale } = await params;
  if (!isAppLocale(locale)) notFound();
  redirect(localizedPath(locale, "/login"));
}
