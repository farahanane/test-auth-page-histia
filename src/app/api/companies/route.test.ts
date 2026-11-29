// @vitest-environment node
import { NextRequest } from "next/server";
import { describe, expect, it } from "vitest";
import { companiesResponseSchema } from "@/features/companies/lib/company-schema";
import { getCompanies } from "@/features/companies/server/get-companies";
import { GET } from "./route";

const request = (search: string) => new NextRequest(`http://localhost:3000/api/companies${search}`);

describe("GET /api/companies", () => {
  it.each(["fr", "en"] as const)("returns the company cards in %s", async (locale) => {
    const response = GET(request(`?locale=${locale}`));
    expect(response.status).toBe(200);
    const body = companiesResponseSchema.parse(await response.json());
    expect(body.companies).toEqual(getCompanies(locale));
  });

  it.each(["", "?locale=", "?locale=de", "?locale=FR"])("refuses a missing or unsupported locale (%s)", async (search) => {
    const response = GET(request(search));
    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({ error: "INVALID_LOCALE" });
  });
});
