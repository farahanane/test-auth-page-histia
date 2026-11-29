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
    subtitle: "Saisissez votre adresse courriel pour recevoir un lien de réinitialisation.",
    submit: "Envoyer le lien",
  },
  sent: {
    title: "Vérifiez votre boîte courriel",
    description: "Si un compte existe pour cette adresse, vous recevrez un lien pour réinitialiser votre mot de passe.",
    resend: "Renvoyer le lien",
    countdown: "({seconds}s)",
    resent: "Un nouveau lien a été envoyé si un compte existe pour cette adresse.",
  },
  reset: {
    title: "Créez un nouveau mot de passe",
    subtitle: "Choisissez un mot de passe d'au moins 8 caractères.",
    newPassword: "Nouveau mot de passe",
    submit: "Enregistrer le mot de passe",
  },
  invalidLink: {
    title: "Lien invalide ou expiré",
    description: "Ce lien a expiré ou a déjà été utilisé. Demandez un nouveau lien.",
    requestNewLink: "Demander un nouveau lien",
  },
};
