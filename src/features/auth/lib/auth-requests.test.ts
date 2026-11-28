import { beforeEach, describe, expect, it, vi } from "vitest";
import { AuthRequestError } from "./auth-error";
import { signInWithEmail, signOut, signUpWithEmail } from "./auth-requests";

const client = vi.hoisted(() => ({ signInEmail: vi.fn(), signUpEmail: vi.fn(), signOut: vi.fn() }));

vi.mock("@/lib/auth-client", () => ({
  authClient: {
    signIn: { email: client.signInEmail },
    signUp: { email: client.signUpEmail },
    signOut: client.signOut,
  },
}));

const user = { id: "u1", email: "jane.doe@example.com", name: "jane.doe" };

beforeEach(() => {
  vi.resetAllMocks();
});

describe("signInWithEmail", () => {
  it("sends the credentials and reports a signed-in account", async () => {
    client.signInEmail.mockResolvedValue({ data: { redirect: false, token: "t", user }, error: null });

    await expect(signInWithEmail({ email: "jane.doe@example.com", password: "secret" })).resolves.toEqual({
      status: "signedIn",
    });
    expect(client.signInEmail).toHaveBeenCalledWith(
      expect.objectContaining({ email: "jane.doe@example.com", password: "secret" }),
    );
  });

  it("reports the second step with the account's methods", async () => {
    client.signInEmail.mockResolvedValue({
      data: { twoFactorRedirect: true, twoFactorMethods: ["otp", "totp"] },
      error: null,
    });

    await expect(signInWithEmail({ email: "both@example.com", password: "secret" })).resolves.toEqual({
      status: "twoFactorRequired",
      methods: ["totp", "otp"],
    });
  });

  it("rejects a second step without usable methods", async () => {
    client.signInEmail.mockResolvedValue({ data: { twoFactorRedirect: true, twoFactorMethods: ["sms"] }, error: null });

    await expect(signInWithEmail({ email: "x@example.com", password: "secret" })).rejects.toBeInstanceOf(AuthRequestError);
  });

  it("throws the normalized server error", async () => {
    client.signInEmail.mockResolvedValue({ data: null, error: { status: 401, code: "INVALID_EMAIL_OR_PASSWORD" } });

    await expect(signInWithEmail({ email: "x@example.com", password: "wrong" })).rejects.toMatchObject({
      kind: { type: "invalidCredentials" },
    });
  });
});

describe("signUpWithEmail", () => {
  it("creates the account with a name derived from the email", async () => {
    client.signUpEmail.mockResolvedValue({ data: { token: "t", user }, error: null });

    await expect(signUpWithEmail({ email: "jane.doe@example.com", password: "long-enough" })).resolves.toBeUndefined();
    expect(client.signUpEmail).toHaveBeenCalledWith(
      expect.objectContaining({ email: "jane.doe@example.com", password: "long-enough", name: "jane.doe" }),
    );
  });

  it("throws when the email is already used", async () => {
    client.signUpEmail.mockResolvedValue({
      data: null,
      error: { status: 422, code: "USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL" },
    });

    await expect(signUpWithEmail({ email: "none@example.com", password: "long-enough" })).rejects.toMatchObject({
      kind: { type: "emailTaken" },
    });
  });
});

describe("signOut", () => {
  it("ends the session", async () => {
    client.signOut.mockResolvedValue({ data: { success: true }, error: null });

    await expect(signOut()).resolves.toBeUndefined();
    expect(client.signOut).toHaveBeenCalledOnce();
  });

  it("throws when the server refuses", async () => {
    client.signOut.mockResolvedValue({ data: null, error: { status: 500 } });

    await expect(signOut()).rejects.toMatchObject({ kind: { type: "unknown" } });
  });
});
