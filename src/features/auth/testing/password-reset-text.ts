import type { PasswordResetText } from "../auth-text";
import { loginText } from "./login-text";

/** French texts used by component tests (the real ones come from `password-reset.content.ts`). */
export const passwordResetText: PasswordResetText = {
  fields: loginText.fields,
  validation: loginText.validation,
  errors: loginText.errors,
  loading: "Chargement…",
  backToSignIn: "Retour à la connexion",
  forgot: {
    title: "Mot de passe oublié ?",
    subtitle: "Saisissez l'adresse courriel de votre compte. Nous vous enverrons un lien pour réinitialiser votre mot de passe.",
    submit: "Envoyer le lien",
  },
  sent: {
    title: "Vérifiez votre boîte courriel",
    description: "Si un compte est associé à cette adresse, vous recevrez un lien pour réinitialiser votre mot de passe. Pensez à vérifier vos courriers indésirables.",
    resend: "Renvoyer le lien",
    countdown: "({seconds}s)",
    resent: "Un nouveau lien a été envoyé si un compte existe pour cette adresse.",
  },
  reset: {
    title: "Créez un nouveau mot de passe",
    subtitle: "Choisissez un nouveau mot de passe pour votre compte.",
    newPassword: "Nouveau mot de passe",
    submit: "Enregistrer le mot de passe",
  },
  invalidLink: {
    title: "Lien invalide ou expiré",
    description: "Ce lien a expiré ou a déjà été utilisé. Demandez un nouveau lien.",
    requestNewLink: "Demander un nouveau lien",
  },
};
