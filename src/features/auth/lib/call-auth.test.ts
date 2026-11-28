import { describe, expect, it } from "vitest";
import { z } from "zod";
import { AuthRequestError } from "./auth-error";
import { type AuthFetchOptions, callAuth } from "./call-auth";

const dataSchema = z.object({ ok: z.literal(true) });

const rejection = async (promise: Promise<unknown>): Promise<AuthRequestError> => {
  const error = await promise.then(
    () => null,
    (reason: unknown) => reason,
  );
  if (!(error instanceof AuthRequestError)) throw new Error("expected an AuthRequestError");
  return error;
};

const failingWith =
  (error: { status: number; code?: string; message?: string }, headers: Record<string, string> = {}) =>
  async ({ onError }: AuthFetchOptions) => {
    onError({ response: new Response(null, { status: error.status, headers }) });
    return { data: null, error };
  };

describe("callAuth", () => {
  it("returns the validated data of a successful call", async () => {
    await expect(callAuth(async () => ({ data: { ok: true }, error: null }), dataSchema)).resolves.toEqual({ ok: true });
  });

  it("throws the normalized error of a failed call", async () => {
    const error = await rejection(
      callAuth(failingWith({ status: 401, code: "INVALID_EMAIL_OR_PASSWORD", message: "Invalid email or password" }), dataSchema),
    );
    expect(error.kind).toEqual({ type: "invalidCredentials" });
  });

  it("never carries the server message", async () => {
    const error = await rejection(callAuth(failingWith({ status: 500, message: "db password is wrong" }), dataSchema));
    expect(error.kind).toEqual({ type: "unknown" });
    expect(error.message).not.toContain("db password");
  });

  it("reads the delay of a 429 from the X-Retry-After header", async () => {
    const error = await rejection(callAuth(failingWith({ status: 429 }, { "X-Retry-After": "10" }), dataSchema));
    expect(error.kind).toEqual({ type: "rateLimited", retryAfterSeconds: 10 });
  });

  it("treats an unexpected success payload as an unknown error", async () => {
    const error = await rejection(callAuth(async () => ({ data: { ok: "yes" }, error: null }), dataSchema));
    expect(error.kind).toEqual({ type: "unknown" });
  });

  it("treats a malformed result as an unknown error", async () => {
    const error = await rejection(callAuth(async () => "not a result", dataSchema));
    expect(error.kind).toEqual({ type: "unknown" });
  });

  it("treats a network failure as an unknown error", async () => {
    const error = await rejection(
      callAuth(async () => {
        throw new TypeError("Failed to fetch");
      }, dataSchema),
    );
    expect(error.kind).toEqual({ type: "unknown" });
  });
});
