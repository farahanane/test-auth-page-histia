import Image from "next/image";

interface StolosLogoProps {
  /** Accessible name; an empty string marks a purely decorative copy. */
  label: string;
  className?: string;
}

// Exported from Figma (`public/brand/stolos-logo.svg`, 169×167); SVG files are served as they are.
const LOGO = { src: "/brand/stolos-logo.svg", width: 169, height: 167 };

/** The 3D Stolos logo. Size it with `className` (e.g. a height and `w-auto`). */
export const StolosLogo = ({ label, className }: StolosLogoProps) => (
  <Image src={LOGO.src} width={LOGO.width} height={LOGO.height} alt={label} loading="eager" className={className} />
);
