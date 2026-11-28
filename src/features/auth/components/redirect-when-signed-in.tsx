import { redirect } from "next/navigation";
import { getCurrentUser } from "../server/current-user";

/** Server Component rendered inside a Suspense boundary: sends a signed-in visitor to their account. */
export const RedirectWhenSignedIn = async ({ accountHref }: { accountHref: string }) => {
  if (await getCurrentUser()) redirect(accountHref);
  return null;
};
