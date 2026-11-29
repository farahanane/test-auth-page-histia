import type { Metadata } from "next";
import { AppDocument } from "@/components/layout/app-document";

export const metadata: Metadata = { title: "/email", robots: { index: false } };

// Outside /{locale} (REQ-21: "/email"). The email itself carries the language of its link (ASSUME-3: French by default).
export default function EmailLayout({ children }: LayoutProps<"/email">) {
  return <AppDocument lang="fr">{children}</AppDocument>;
}
