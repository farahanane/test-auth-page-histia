import { type Dictionary, t } from "intlayer";

const accountContent = {
  key: "account",
  content: {
    title: t({ fr: "Vous êtes connecté·e", en: "You are signed in" }),
    greeting: t({ fr: "Bonjour {name} !", en: "Hello {name}!" }),
    emailLabel: t({ fr: "Adresse courriel", en: "Email address" }),
    signOut: t({ fr: "Se déconnecter", en: "Sign out" }),
    signOutError: t({
      fr: "La déconnexion a échoué. Réessayez.",
      en: "Signing out failed. Please try again.",
    }),
    loading: t({ fr: "Vérification de votre session…", en: "Checking your session…" }),
  },
} satisfies Dictionary;

export default accountContent;
