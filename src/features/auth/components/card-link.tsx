import Link from "next/link";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";

interface CardLinkProps {
  href: string;
  children: ReactNode;
  /** `primary` looks like the card's main button; `subtle` is a text link (e.g. "Retour à la connexion"). */
  appearance?: "primary" | "subtle";
}

export const CardLink = ({ href, children, appearance = "subtle" }: CardLinkProps) =>
  appearance === "primary" ? (
    <Button
      asChild
      variant="primary"
      alignment="center"
      textSize="base"
      className="h-12.5 w-full rounded-md font-medium text-white hover:bg-primary-300"
    >
      <Link href={href}>{children}</Link>
    </Button>
  ) : (
    <Button asChild variant="ghostDark" className="self-center font-medium">
      <Link href={href}>{children}</Link>
    </Button>
  );
