import type { Sector } from "@/components/sectors/sectors";
import type { CompanyBadge } from "./lib/company-badge";

/** Translated labels of the company cards (REQ-30), read on the server and passed as props. */
export interface CompanyText {
  sectors: Record<Sector, string>;
  badges: Record<CompanyBadge, string>;
}
