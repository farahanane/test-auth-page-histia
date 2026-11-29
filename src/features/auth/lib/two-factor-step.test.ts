import { describe, expect, it } from "vitest";
import { readTwoFactorStep, twoFactorStepSearch } from "./two-factor-step";

const read = (search: string) => readTwoFactorStep(new URLSearchParams(search));

describe("readTwoFactorStep", () => {
  it("is null outside the verification step", () => {
    expect(read("")).toBeNull();
    expect(read("methods=totp")).toBeNull();
    expect(read("step=other&methods=totp")).toBeNull();
  });

  it("is null when the methods are missing or invalid", () => {
    expect(read("step=verify")).toBeNull();
    expect(read("step=verify&methods=sms")).toBeNull();
  });

  it("reads the account's methods", () => {
    expect(read("step=verify&methods=totp")).toEqual({ methods: ["totp"], emailCodeSent: false });
    expect(read("step=verify&methods=totp,otp")).toEqual({ methods: ["totp", "otp"], emailCodeSent: false });
  });

  it("reads whether an email code was requested", () => {
    expect(read("step=verify&methods=totp,otp&emailCode=sent")).toEqual({
      methods: ["totp", "otp"],
      emailCodeSent: true,
    });
  });
});

describe("twoFactorStepSearch", () => {
  it("writes the step in the URL search", () => {
    expect(twoFactorStepSearch({ methods: ["totp"], emailCodeSent: false })).toBe("?step=verify&methods=totp");
    expect(twoFactorStepSearch({ methods: ["otp", "totp"], emailCodeSent: true })).toBe(
      "?step=verify&methods=totp,otp&emailCode=sent",
    );
  });

  it("round-trips with readTwoFactorStep", () => {
    const step = { methods: ["totp", "otp"] as const, emailCodeSent: true };
    expect(read(twoFactorStepSearch({ ...step, methods: [...step.methods] }).slice(1))).toEqual({
      methods: ["totp", "otp"],
      emailCodeSent: true,
    });
  });
});
