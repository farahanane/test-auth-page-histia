import { z } from "zod";
import { CompanyStatus } from "@/components/company/company-status";
import { SECTORS } from "@/components/sectors/sectors";

/** One background card, as returned by `/api/companies` (description already in the requested language). */
export const companySchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  logo: z.object({
    letter: z.string().length(1),
    color: z.string().regex(/^#[0-9a-f]{6}$/i),
  }),
  description: z.string(),
  // Stable identifiers: their labels are translated by the frontend.
  sectors: z.array(z.enum(SECTORS)),
  status: z.enum(CompanyStatus),
});

export type Company = z.infer<typeof companySchema>;

export const companiesResponseSchema = z.object({ companies: z.array(companySchema) });

export type CompaniesResponse = z.infer<typeof companiesResponseSchema>;
