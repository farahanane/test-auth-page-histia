import "server-only";
import { headers } from "next/headers";
import { z } from "zod";
import { auth } from "@/lib/auth";

export interface CurrentUser {
  name: string;
  email: string;
}

const sessionSchema = z.object({ user: z.object({ name: z.string(), email: z.string() }) });

/**
 * The signed-in user, checked by Better-Auth against the database (a cookie alone proves nothing).
 * Returns only what the pages display; anything unexpected counts as signed out.
 */
export const getCurrentUser = async (): Promise<CurrentUser | null> => {
  const session = sessionSchema.safeParse(await auth.api.getSession({ headers: await headers() }));
  if (!session.success) return null;
  const { name, email } = session.data.user;
  return { name, email };
};
