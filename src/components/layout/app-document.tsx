import { Inter } from "next/font/google";
import type { ReactNode } from "react";
import "@/app/globals.css";
import { cn } from "@/lib/utils";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });

interface AppDocumentProps {
  lang: string;
  /** Extra classes on `<html>` (e.g. the root font size of a layout). */
  className?: string;
  children: ReactNode;
}

/** `<html>`/`<body>` shared by the root layouts (`/[locale]`, `/code`, `/email`). */
export const AppDocument = ({ lang, className, children }: AppDocumentProps) => (
  <html lang={lang} className={cn(inter.variable, "h-full antialiased", className)}>
    <body className="flex min-h-full flex-col">{children}</body>
  </html>
);
