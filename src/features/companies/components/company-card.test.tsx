import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { CompanyStatus } from "@/components/company/company-status";
import { companyText, makeCompany } from "../testing/company-fixtures";
import { CompanyCard } from "./company-card";

describe("CompanyCard", () => {
  it("shows the name, description and translated sectors returned by the server", () => {
    render(<CompanyCard company={makeCompany()} text={companyText} />);
    const card = screen.getByRole("article", { name: "Santéo" });
    expect(card).toHaveTextContent("Plateforme numérique facilitant la prise de rendez-vous médicaux");
    const sectors = within(card).getAllByRole("listitem").map((item) => item.textContent);
    expect(sectors).toEqual(["Santé", "Logiciel", "IA"]);
  });

  it("shows the logo letter on the logo colour", () => {
    const { container } = render(
      <CompanyCard company={makeCompany({ logo: { letter: "S", color: "#2f6fd6" } })} text={companyText} />,
    );
    const logo = container.querySelector("[data-company-logo]");
    expect(logo).toHaveTextContent("S");
    expect(logo).toHaveStyle({ backgroundColor: "#2f6fd6" });
  });

  // REQ-32
  it.each([
    [CompanyStatus.CLOSED, "Fermée"],
    [CompanyStatus.INACTIVE, "Fermée"],
    [CompanyStatus.ACQUIRED, "Vendue"],
  ])("a %s company shows the “%s” badge", (status, badge) => {
    render(<CompanyCard company={makeCompany({ status })} text={companyText} />);
    expect(screen.getByText(badge)).toBeInTheDocument();
  });

  it("an active company has no badge", () => {
    render(<CompanyCard company={makeCompany({ status: CompanyStatus.ACTIVE })} text={companyText} />);
    expect(screen.queryByText("Fermée")).not.toBeInTheDocument();
    expect(screen.queryByText("Vendue")).not.toBeInTheDocument();
  });
});
