import { describe, expect, it } from "vitest";
import { companiesResponseSchema } from "./company-schema";

const company = {
  id: "santeo",
  name: "Santéo",
  logo: { letter: "S", color: "#2f6fd6" },
  description: "Prise de rendez-vous médicaux",
  sectors: ["HEALTHCARE", "SOFTWARE"],
  status: "CLOSED",
};

const parse = (overrides: Record<string, unknown>) =>
  companiesResponseSchema.safeParse({ companies: [{ ...company, ...overrides }] });

describe("companiesResponseSchema", () => {
  it("accepts the payload of /api/companies", () => {
    expect(companiesResponseSchema.parse({ companies: [company] })).toEqual({ companies: [company] });
  });

  it("rejects a sector or a status the app does not know", () => {
    expect(parse({ sectors: ["HEALTHCARE", "UNKNOWN"] }).success).toBe(false);
    expect(parse({ status: "BANKRUPT" }).success).toBe(false);
  });

  it("only accepts a hex colour and a single letter for the logo, since both end up in styles and text", () => {
    expect(parse({ logo: { letter: "S", color: "red; background: url(x)" } }).success).toBe(false);
    expect(parse({ logo: { letter: "", color: "#2f6fd6" } }).success).toBe(false);
    expect(parse({ logo: { letter: "SA", color: "#2f6fd6" } }).success).toBe(false);
  });

  it("requires a name", () => {
    expect(parse({ name: "" }).success).toBe(false);
  });
});
