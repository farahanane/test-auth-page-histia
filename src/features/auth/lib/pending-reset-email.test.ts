import { beforeEach, describe, expect, it, vi } from "vitest";
import { clearPendingResetEmail, readPendingResetEmail, savePendingResetEmail } from "./pending-reset-email";

beforeEach(() => {
  sessionStorage.clear();
});

describe("pending reset email", () => {
  it("keeps the address for this tab, for the resend button after a reload", () => {
    savePendingResetEmail("jane@example.com");
    expect(readPendingResetEmail()).toBe("jane@example.com");
    expect(localStorage.length).toBe(0);
  });

  it("is empty when nothing was saved, or after clearing", () => {
    expect(readPendingResetEmail()).toBeNull();
    savePendingResetEmail("jane@example.com");
    clearPendingResetEmail();
    expect(readPendingResetEmail()).toBeNull();
  });

  it("ignores a value that is not an email address", () => {
    sessionStorage.setItem("stolos:password-reset-email", "not an email");
    expect(readPendingResetEmail()).toBeNull();
  });

  it("does not fail when storage is blocked", () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("SecurityError");
    });
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("SecurityError");
    });
    expect(() => savePendingResetEmail("jane@example.com")).not.toThrow();
    expect(readPendingResetEmail()).toBeNull();
  });
});
