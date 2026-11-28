import { beforeEach, describe, expect, it, vi } from "vitest";
import { getCurrentUser } from "./current-user";

const mocks = vi.hoisted(() => ({ getSession: vi.fn(), headers: vi.fn() }));

vi.mock("next/headers", () => ({ headers: mocks.headers }));
vi.mock("@/lib/auth", () => ({ auth: { api: { getSession: mocks.getSession } } }));

const requestHeaders = new Headers({ cookie: "better-auth.session_token=abc" });

beforeEach(() => {
  vi.resetAllMocks();
  mocks.headers.mockResolvedValue(requestHeaders);
});

describe("getCurrentUser", () => {
  it("checks the session with the request headers", async () => {
    mocks.getSession.mockResolvedValue(null);
    await getCurrentUser();
    expect(mocks.getSession).toHaveBeenCalledWith({ headers: requestHeaders });
  });

  it("returns null without a session", async () => {
    mocks.getSession.mockResolvedValue(null);
    await expect(getCurrentUser()).resolves.toBeNull();
  });

  it("returns only the name and email of the signed-in user", async () => {
    mocks.getSession.mockResolvedValue({
      session: { id: "s1", token: "secret-token", userId: "u1" },
      user: { id: "u1", name: "No MFA", email: "none@example.com", twoFactorEnabled: false },
    });
    await expect(getCurrentUser()).resolves.toEqual({ name: "No MFA", email: "none@example.com" });
  });

  it("treats an unexpected session shape as signed out", async () => {
    mocks.getSession.mockResolvedValue({ user: { id: "u1" } });
    await expect(getCurrentUser()).resolves.toBeNull();
  });
});
