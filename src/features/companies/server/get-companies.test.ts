// @vitest-environment node
import { describe, expect, it } from "vitest";
import { companyBadge } from "../lib/company-badge";
import { companiesResponseSchema } from "../lib/company-schema";
import { getCompanies } from "./get-companies";

describe("getCompanies", () => {
  it("returns cards the client accepts, in both languages", () => {
    for (const locale of ["fr", "en"] as const) {
      const companies = getCompanies(locale);
      expect(companies.length).toBeGreaterThan(0);
      expect(companiesResponseSchema.safeParse({ companies }).success).toBe(true);
    }
  });

  it("gives each card its description in the requested language, and keeps names and sectors as they are", () => {
    const french = getCompanies("fr");
    const english = getCompanies("en");
    english.forEach((company, index) => {
      expect(company.description).not.toBe("");
      expect(company.description).not.toBe(french[index]?.description);
      expect(company.name).toBe(french[index]?.name);
      expect(company.sectors).toEqual(french[index]?.sectors);
    });
  });

  it("has unique ids, used as React keys", () => {
    const ids = getCompanies("fr").map((company) => company.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("includes closed and sold companies, so both badges of the design are shown", () => {
    const badges = new Set(getCompanies("fr").map((company) => companyBadge(company.status)));
    expect(badges).toEqual(new Set(["closed", "sold", null]));
  });
});
