import { getIntlayer } from "intlayer";
import { Suspense } from "react";
import { z } from "zod";
import { ResetPasswordEmail } from "@/features/email/components/reset-password-email";
import { getLatestResetLink } from "@/features/email/server/latest-reset-link";

const emailSchema = z.email();

/** Reads the database on every request, so it streams in behind the static page shell. */
const LatestResetEmail = async ({ searchParams }: Pick<PageProps<"/email">, "searchParams">) => {
  const { to } = await searchParams;
  const address = emailSchema.safeParse(to);
  // An invalid `?to=` must not fall back to another account's email.
  const link = to === undefined || address.success ? await getLatestResetLink(address.data) : null;

  if (!link) {
    const { empty } = getIntlayer("reset-email", "fr");
    return (
      <section className="mx-auto flex max-w-[37.5rem] flex-col gap-s rounded-m border border-white/8 bg-[#1a1730] p-2xl">
        <h1 className="text-ms font-semibold">{empty.title}</h1>
        <p className="text-s">{empty.description}</p>
      </section>
    );
  }

  return <ResetPasswordEmail text={getIntlayer("reset-email", link.locale)} href={link.href} locale={link.locale} />;
};

/** REQ-21: the reset email, viewable here since no real email is sent. Optional `?to=` filters by address. */
export default function EmailPage({ searchParams }: PageProps<"/email">) {
  return (
    <main className="min-h-dvh bg-[#121022] px-m py-4xl">
      <Suspense fallback={null}>
        <LatestResetEmail searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
