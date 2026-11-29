import type { QueryClient } from "@tanstack/react-query";
import { screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { renderWithQuery } from "@/features/auth/testing/render-with-query";
import { companyText, makeCompany } from "../testing/company-fixtures";
import { CompanyBackground } from "./company-background";

const fetchMock = vi.fn<typeof fetch>();

const respondWith = (body: unknown, status = 200) =>
  fetchMock.mockResolvedValue(new Response(JSON.stringify(body), { status }));

const companies = Array.from({ length: 10 }, (_, index) =>
  makeCompany({ id: `company-${index}`, name: `Entreprise ${index}` }),
);

/** Waits until the request has failed, so "no card" is checked after the answer, not before it. */
const waitForFailure = (client: QueryClient, locale: string) =>
  waitFor(() => expect(client.getQueryState(["companies", locale])?.status).toBe("error"));

beforeEach(() => {
  fetchMock.mockReset();
  vi.stubGlobal("fetch", fetchMock);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("CompanyBackground", () => {
  it("asks the server for the cards in the page language", async () => {
    respondWith({ companies: [] });
    renderWithQuery(<CompanyBackground locale="en" text={companyText} />);
    await waitFor(() => expect(fetchMock).toHaveBeenCalledWith("/api/companies?locale=en"));
  });

  it("shows the cards returned by the server, up to the eight places of the design", async () => {
    respondWith({ companies });
    renderWithQuery(<CompanyBackground locale="fr" text={companyText} />);
    const cards = await screen.findAllByRole("article");
    expect(cards.map((card) => card.getAttribute("aria-label"))).toEqual(
      companies.slice(0, 8).map((company) => company.name),
    );
  });

  it("places cards on both sides of the page", async () => {
    respondWith({ companies });
    renderWithQuery(<CompanyBackground locale="fr" text={companyText} />);
    const cards = await screen.findAllByRole("article");
    const sides = cards.map((card) => card.closest<HTMLElement>("[data-side]")?.dataset.side);
    expect(sides.filter((side) => side === "left")).toHaveLength(4);
    expect(sides.filter((side) => side === "right")).toHaveLength(4);
  });

  // The background is decorative: a failure must never get in the way of signing in.
  it("shows no card when the server fails", async () => {
    respondWith({ error: "boom" }, 500);
    const { client } = renderWithQuery(<CompanyBackground locale="fr" text={companyText} />);
    await waitForFailure(client, "fr");
    expect(screen.queryAllByRole("article")).toHaveLength(0);
  });

  it("shows no card when the answer is not what the app expects", async () => {
    respondWith({ companies: [{ ...makeCompany(), status: "BANKRUPT" }] });
    const { client } = renderWithQuery(<CompanyBackground locale="fr" text={companyText} />);
    await waitForFailure(client, "fr");
    expect(screen.queryAllByRole("article")).toHaveLength(0);
  });
});
