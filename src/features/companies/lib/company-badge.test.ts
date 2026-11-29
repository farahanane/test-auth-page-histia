import { describe, expect, it } from "vitest";
import { CompanyStatus } from "@/components/company/company-status";
import { companyBadge } from "./company-badge";

// REQ-32: CLOSED and INACTIVE → "closed" badge, ACQUIRED → "sold" badge, ACTIVE → no badge.
describe("companyBadge", () => {
  it.each([
    [CompanyStatus.CLOSED, "closed"],
    [CompanyStatus.INACTIVE, "closed"],
    [CompanyStatus.ACQUIRED, "sold"],
    [CompanyStatus.ACTIVE, null],
  ] as const)("%s → %s", (status, badge) => {
    expect(companyBadge(status)).toBe(badge);
  });
});
