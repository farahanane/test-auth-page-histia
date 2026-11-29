import { CompanyStatus } from "@/components/company/company-status";

export type CompanyBadge = "closed" | "sold";

const BADGE_BY_STATUS: Record<CompanyStatus, CompanyBadge | null> = {
  [CompanyStatus.ACTIVE]: null,
  [CompanyStatus.CLOSED]: "closed",
  [CompanyStatus.INACTIVE]: "closed",
  [CompanyStatus.ACQUIRED]: "sold",
};

/** Badge shown on a company card for its status, if any. */
export const companyBadge = (status: CompanyStatus): CompanyBadge | null => BADGE_BY_STATUS[status];
