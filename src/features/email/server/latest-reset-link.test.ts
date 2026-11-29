// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";
import { getLatestResetLink } from "./latest-reset-link";

const prismaMock = vi.hoisted(() => ({ devMail: { findFirst: vi.fn() } }));
vi.mock("@/lib/prisma", () => ({ prisma: prismaMock }));

const content = "http://localhost:3000/api/auth/reset-password/Abc?callbackURL=%2Fen%2Freset-password";

beforeEach(() => {
  vi.resetAllMocks();
});

describe("getLatestResetLink", () => {
  it("reads the latest reset email, for any account by default", async () => {
    prismaMock.devMail.findFirst.mockResolvedValue({ content });
    await expect(getLatestResetLink()).resolves.toEqual({ href: content, locale: "en" });
    expect(prismaMock.devMail.findFirst).toHaveBeenCalledWith(
      expect.objectContaining({ where: { kind: "PASSWORD_RESET" }, orderBy: { createdAt: "desc" } }),
    );
  });

  it("can be limited to one address", async () => {
    prismaMock.devMail.findFirst.mockResolvedValue({ content });
    await getLatestResetLink("jane@example.com");
    expect(prismaMock.devMail.findFirst).toHaveBeenCalledWith(
      expect.objectContaining({ where: { kind: "PASSWORD_RESET", to: "jane@example.com" } }),
    );
  });

  it("is null when there is no email or its link is unusable", async () => {
    prismaMock.devMail.findFirst.mockResolvedValue(null);
    await expect(getLatestResetLink()).resolves.toBeNull();
    prismaMock.devMail.findFirst.mockResolvedValue({ content: "javascript:alert(1)" });
    await expect(getLatestResetLink()).resolves.toBeNull();
  });
});
