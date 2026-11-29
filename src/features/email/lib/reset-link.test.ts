// @vitest-environment node
import { describe, expect, it } from "vitest";
import { parseResetLink } from "./reset-link";

const link = (callbackURL: string) =>
  `http://localhost:3000/api/auth/reset-password/Abc123?callbackURL=${encodeURIComponent(callbackURL)}`;

describe("parseResetLink", () => {
  it("keeps the link and reads the language of the page it leads to", () => {
    expect(parseResetLink(link("/en/reset-password"))).toEqual({ href: link("/en/reset-password"), locale: "en" });
    expect(parseResetLink(link("/fr/reset-password"))?.locale).toBe("fr");
  });

  it("falls back to French when the language is unknown (ASSUME-3)", () => {
    expect(parseResetLink(link("/de/reset-password"))?.locale).toBe("fr");
    expect(parseResetLink("http://localhost:3000/api/auth/reset-password/Abc123")?.locale).toBe("fr");
  });

  it("rejects anything that is not an http(s) link", () => {
    expect(parseResetLink("javascript:alert(1)")).toBeNull();
    expect(parseResetLink("not a url")).toBeNull();
  });
});
