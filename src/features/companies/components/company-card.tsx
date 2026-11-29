import { SectorTag } from "@/components/sectors/sector-tag";
import { cn } from "@/lib/utils";
import type { CompanyText } from "../company-text";
import { type CompanyBadge, companyBadge } from "../lib/company-badge";
import type { Company } from "../lib/company-schema";

interface CompanyCardProps {
  company: Company;
  text: CompanyText;
}

const badgeTone: Record<CompanyBadge, string> = {
  closed: "bg-danger-100 text-danger",
  sold: "bg-warning-100 text-warning",
};

/** One background card: logo monogram, name, status badge, description and monochrome sectors. */
export const CompanyCard = ({ company, text }: CompanyCardProps) => {
  const { name, logo, description, sectors, status } = company;
  const badge = companyBadge(status);

  return (
    <article aria-label={name} className="glassmorphism w-[34.375rem] overflow-hidden rounded-m p-[1.125rem]">
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -top-l left-xs text-[11rem] leading-none font-bold italic opacity-10 select-none"
        style={{ color: logo.color }}
      >
        {logo.letter}
      </span>

      <div className="relative flex items-start justify-between gap-m">
        <div className="flex min-w-0 items-center gap-sm">
          <span
            data-company-logo
            className="flex size-[2.375rem] shrink-0 items-center justify-center rounded-full text-sm font-medium text-white/85 italic"
            style={{ backgroundColor: logo.color }}
          >
            {logo.letter}
          </span>
          <p className="truncate text-ms font-semibold">{name}</p>
        </div>
        {badge && <span className={cn("shrink-0 rounded-xs px-s py-xs text-xs", badgeTone[badge])}>{text.badges[badge]}</span>}
      </div>

      <p className="relative mt-m line-clamp-2 min-h-[2.25rem] max-w-[22rem] text-sx leading-[1.125rem] font-light text-white/85">
        {description}
      </p>

      <ul className="relative mt-m flex flex-wrap gap-x-xl gap-y-xs">
        {sectors.map((sector) => (
          <li key={sector}>
            <SectorTag sector={sector} label={text.sectors[sector]} isMonochrome />
          </li>
        ))}
      </ul>
    </article>
  );
};
