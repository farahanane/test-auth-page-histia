"use client";

import type { CSSProperties } from "react";
import type { AppLocale } from "@/i18n/locale";
import type { CompanyText } from "../company-text";
import { useCompanies } from "../hooks/use-companies";
import { CompanyCard } from "./company-card";

interface CardSlot {
  side: "left" | "right";
  /** Figma 1920×1080 frame: x of the edge facing the centre (right edge on the left, left edge on the right). */
  innerEdge: number;
  top: number;
}

const FRAME_WIDTH = 1920;
const FRAME_HEIGHT = 1080;
const CARD_WIDTH = "34.375rem";

// Card places measured on the Figma frames; cards are cropped by the viewport edges, as designed.
const CARD_SLOTS: readonly CardSlot[] = [
  { side: "left", innerEdge: 415, top: 58 },
  { side: "left", innerEdge: 268, top: 318 },
  { side: "left", innerEdge: 437, top: 588 },
  { side: "left", innerEdge: 345, top: 857 },
  { side: "right", innerEdge: 1485, top: 66 },
  { side: "right", innerEdge: 1635, top: 326 },
  { side: "right", innerEdge: 1524, top: 600 },
  { side: "right", innerEdge: 1640, top: 848 },
];

const percent = (value: number, total: number) => `${((value / total) * 100).toFixed(2)}%`;

// Positions scale with the viewport, so the centre column stays free at 1920×1080 and at 1400×900.
const slotStyle = ({ side, innerEdge, top }: CardSlot): CSSProperties => ({
  top: percent(top, FRAME_HEIGHT),
  left: side === "left" ? `calc(${percent(innerEdge, FRAME_WIDTH)} - ${CARD_WIDTH})` : percent(innerEdge, FRAME_WIDTH),
});

interface CompanyBackgroundProps {
  locale: AppLocale;
  text: CompanyText;
}

/**
 * Decorative company cards behind the auth card (REQ-30–32), fetched from `/api/companies`.
 * While loading or after a failure nothing is shown: the background never blocks signing in.
 * Hidden on phone-sized screens only: on smaller laptops they slide under the form's blurred glass, as decoration.
 */
export const CompanyBackground = ({ locale, text }: CompanyBackgroundProps) => {
  const { data: companies } = useCompanies(locale);
  if (!companies) return null;

  return (
    <div className="absolute inset-0 hidden opacity-40 md:block">
      {CARD_SLOTS.map((slot, index) => {
        const company = companies[index];
        return (
          company && (
            <div key={company.id} data-side={slot.side} className="absolute" style={slotStyle(slot)}>
              <CompanyCard company={company} text={text} />
            </div>
          )
        );
      })}
    </div>
  );
};
