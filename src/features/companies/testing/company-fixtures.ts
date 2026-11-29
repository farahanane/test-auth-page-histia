import { z } from "zod";
import { SECTORS } from "@/components/sectors/sectors";
import type { CompanyText } from "../company-text";
import type { Company } from "../lib/company-schema";

// Every sector needs a label; the ones in the Figma card get their French name.
const sectorLabels = z.record(z.enum(SECTORS), z.string()).parse({
  ...Object.fromEntries(SECTORS.map((sector) => [sector, `Secteur ${sector}`])),
  HEALTHCARE: "Santé",
  SOFTWARE: "Logiciel",
  ARTIFICIAL_INTELLIGENCE: "IA",
});

export const companyText: CompanyText = {
  sectors: sectorLabels,
  badges: { closed: "Fermée", sold: "Vendue" },
};

export const makeCompany = (overrides: Partial<Company> = {}): Company => ({
  id: "santeo",
  name: "Santéo",
  logo: { letter: "S", color: "#2f6fd6" },
  description: "Plateforme numérique facilitant la prise de rendez-vous médicaux",
  sectors: ["HEALTHCARE", "SOFTWARE", "ARTIFICIAL_INTELLIGENCE"],
  status: "ACTIVE",
  ...overrides,
});
