import { describe, expect, it } from "vitest";
import { loginText } from "../testing/login-text";
import { getFieldErrorMessage } from "./field-error-message";

describe("getFieldErrorMessage", () => {
  it("is empty when the field has no error", () => {
    expect(getFieldErrorMessage(undefined, loginText)).toBeUndefined();
  });

  it("translates a schema message key", () => {
    expect(getFieldErrorMessage("emailInvalid", loginText)).toBe("Adresse courriel invalide.");
  });

  it("translates a server error put on a field", () => {
    expect(getFieldErrorMessage("emailTaken", loginText)).toBe("Un compte existe déjà avec cette adresse.");
  });

  it("never shows an unexpected message as is", () => {
    expect(getFieldErrorMessage("Invalid input: expected string", loginText)).toBe("Une erreur est survenue.");
    expect(getFieldErrorMessage("rateLimited", loginText)).toBe("Une erreur est survenue.");
  });
});
