import { describe, expect, it } from "vitest";
import { formatMessage } from "./format-message";

describe("formatMessage", () => {
  it("replaces each placeholder with its value", () => {
    expect(formatMessage("Réessayez dans {seconds} s.", { seconds: 8 })).toBe("Réessayez dans 8 s.");
  });

  it("replaces repeated placeholders", () => {
    expect(formatMessage("{n} / {n}", { n: "a" })).toBe("a / a");
  });

  it("leaves unknown placeholders as they are", () => {
    expect(formatMessage("Hello {name}", {})).toBe("Hello {name}");
  });
});
