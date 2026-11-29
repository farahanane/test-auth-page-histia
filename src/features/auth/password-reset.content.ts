import { type Dictionary, t } from "intlayer";

const passwordResetContent = {
  key: "password-reset",
  content: {
    loading: t({ fr: "Chargement…", en: "Loading…" }),
    backToSignIn: t({ fr: "Retour à la connexion", en: "Back to sign in" }),
    forgot: {
      title: t({ fr: "Mot de passe oublié ?", en: "Forgot your password?" }),
      subtitle: t({
        fr: "Saisissez l'adresse courriel de votre compte pour recevoir un lien de réinitialisation.",
        en: "Enter your account's email address to receive a reset link.",
      }),
      submit: t({ fr: "Envoyer le lien", en: "Send the link" }),
    },
    sent: {
      title: t({ fr: "Vérifiez votre boîte courriel", en: "Check your inbox" }),
      description: t({
        fr: "Si un compte existe pour cette adresse, vous recevrez un lien pour réinitialiser votre mot de passe. Il expire dans une heure.",
        en: "If an account exists for this address, you will receive a link to reset your password. It expires in one hour.",
      }),
      resend: t({ fr: "Renvoyer le lien", en: "Resend the link" }),
      countdown: t({ fr: "({seconds}s)", en: "({seconds}s)" }),
      resent: t({
        fr: "Si un compte existe pour cette adresse, un nouveau lien vient d'être envoyé.",
        en: "If an account exists for this address, a new link has just been sent.",
      }),
    },
    reset: {
      title: t({ fr: "Créez un nouveau mot de passe", en: "Create a new password" }),
      subtitle: t({
        fr: "Choisissez un mot de passe d'au moins 8 caractères.",
        en: "Choose a password of at least 8 characters.",
      }),
      newPassword: t({ fr: "Nouveau mot de passe", en: "New password" }),
      submit: t({ fr: "Enregistrer le mot de passe", en: "Save the password" }),
    },
    invalidLink: {
      title: t({ fr: "Ce lien ne fonctionne plus", en: "This link no longer works" }),
      description: t({
        fr: "Ce lien de réinitialisation est invalide, a expiré ou a déjà été utilisé. Demandez-en un nouveau.",
        en: "This reset link is invalid, has expired or has already been used. Request a new one.",
      }),
      requestNewLink: t({ fr: "Demander un nouveau lien", en: "Request a new link" }),
    },
  },
} satisfies Dictionary;

export default passwordResetContent;
