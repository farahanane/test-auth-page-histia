import "server-only";
import { prisma } from "@/lib/prisma";
import { parseResetLink, type ResetLink } from "../lib/reset-link";

/**
 * Latest reset link "sent" by the server (stored in `DevMail`, read only), optionally for one address.
 * Like `/code`, this is a development stand-in for a mailbox.
 */
export const getLatestResetLink = async (to?: string): Promise<ResetLink | null> => {
  const mail = await prisma.devMail.findFirst({
    where: { kind: "PASSWORD_RESET", ...(to ? { to } : {}) },
    orderBy: { createdAt: "desc" },
    select: { content: true },
  });
  return mail ? parseResetLink(mail.content) : null;
};
