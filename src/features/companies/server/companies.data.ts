import "server-only";
import type { AppLocale } from "@/i18n/locale";
import type { Company } from "../lib/company-schema";

export interface CompanyRecord extends Omit<Company, "description"> {
  description: Record<AppLocale, string>;
}

// Fictional companies (ASSUME-11). Names and logos are not translated; descriptions are (CLAR-4).
// The order is the order of the background slots: four on the left, then four on the right.
export const COMPANIES: readonly CompanyRecord[] = [
  {
    id: "santeo",
    name: "Santéo",
    logo: { letter: "S", color: "#2f6fd6" },
    description: {
      fr: "Plateforme numérique facilitant la prise de rendez-vous médicaux et la gestion des consultations",
      en: "Digital platform that makes booking medical appointments and managing consultations easier",
    },
    sectors: ["HEALTHCARE", "SOFTWARE", "ARTIFICIAL_INTELLIGENCE"],
    status: "CLOSED",
  },
  {
    id: "voltea",
    name: "Voltéa",
    logo: { letter: "V", color: "#d49a1c" },
    description: {
      fr: "Production d'électricité solaire et éolienne pour les collectivités locales",
      en: "Solar and wind power generation for local authorities",
    },
    sectors: ["ENERGY", "ECOLOGY"],
    status: "ACTIVE",
  },
  {
    id: "orbelis",
    name: "Orbelis",
    logo: { letter: "O", color: "#6c5ce7" },
    description: {
      fr: "Conception et lancement de nanosatellites d'observation de la Terre",
      en: "Design and launch of Earth observation nanosatellites",
    },
    sectors: ["SPACE", "NEW_TECHNOLOGIES"],
    status: "ACTIVE",
  },
  {
    id: "tresoria",
    name: "Trésoria",
    logo: { letter: "T", color: "#1f9d8b" },
    description: {
      fr: "Logiciel de gestion de trésorerie pour les petites et moyennes entreprises",
      en: "Cash management software for small and medium-sized businesses",
    },
    sectors: ["FINANCE", "SOFTWARE"],
    status: "ACQUIRED",
  },
  {
    id: "semavia",
    name: "Semavia",
    logo: { letter: "S", color: "#4c9a2a" },
    description: {
      fr: "Semences et biostimulants pour une agriculture plus économe en eau",
      en: "Seeds and biostimulants for farming that uses less water",
    },
    sectors: ["AGRICULTURE", "BIOTECHNOLOGY"],
    status: "ACTIVE",
  },
  {
    id: "kinetika",
    name: "Kinetika",
    logo: { letter: "K", color: "#d64161" },
    description: {
      fr: "Application de coaching sportif personnalisé et de suivi de la récupération",
      en: "App for personalised sports coaching and recovery tracking",
    },
    sectors: ["SPORTS", "HEALTHCARE"],
    status: "ACTIVE",
  },
  {
    id: "juridika",
    name: "Juridika",
    logo: { letter: "J", color: "#8e44ad" },
    description: {
      fr: "Assistant de recherche juridique pour les cabinets d'avocats",
      en: "Legal research assistant for law firms",
    },
    sectors: ["LEGAL", "ARTIFICIAL_INTELLIGENCE", "SOFTWARE"],
    status: "ACTIVE",
  },
  {
    id: "renobat",
    name: "Rénobat",
    logo: { letter: "R", color: "#b5651d" },
    description: {
      fr: "Rénovation énergétique des bâtiments résidentiels et tertiaires",
      en: "Energy-efficient renovation of residential and commercial buildings",
    },
    sectors: ["CONSTRUCTION", "REAL_ESTATE"],
    status: "INACTIVE",
  },
];
