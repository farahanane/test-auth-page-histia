import type { LoginText } from "../auth-text";

/** French texts used by component tests (the real ones come from `auth.content.ts`). */
export const loginText: LoginText = {
  tabs: { label: "Connexion ou inscription", signIn: "Connexion", signUp: "Inscription" },
  signIn: {
    title: "Ravi de vous revoir sur Stolos !",
    subtitle: "Connectez-vous à votre compte",
    forgotPassword: "Mot de passe oublié ?",
    submit: "S'inscrire",
  },
  signUp: { title: "Bienvenue sur Stolos !", subtitle: "Créez votre compte", submit: "Créer mon compte" },
  legal: { label: "Informations légales", terms: "Conditions d'utilisation", privacy: "Politique de confidentialité" },
  fields: {
    email: "Adresse courriel",
    password: "Mot de passe",
    confirmPassword: "Confirmer le mot de passe",
    showPassword: "Afficher le mot de passe",
    hidePassword: "Masquer le mot de passe",
  },
  validation: {
    emailRequired: "Saisissez votre adresse courriel.",
    emailInvalid: "Adresse courriel invalide.",
    passwordRequired: "Saisissez votre mot de passe.",
    passwordTooShort: "8 caractères minimum.",
    passwordTooLong: "128 caractères maximum.",
    passwordConfirmationRequired: "Confirmez votre mot de passe.",
    passwordsDoNotMatch: "Les mots de passe ne correspondent pas.",
    recoveryCodeRequired: "Saisissez un code de récupération.",
    recoveryCodeInvalid: "Code de récupération invalide.",
  },
  errors: {
    invalidCredentials: "Adresse courriel ou mot de passe incorrect.",
    emailTaken: "Un compte existe déjà avec cette adresse.",
    passwordTooShort: "8 caractères minimum.",
    passwordTooLong: "128 caractères maximum.",
    invalidCode: "Code invalide ou expiré.",
    invalidRecoveryCode: "Code de récupération invalide.",
    emailCodeExpired: "Ce code a expiré.",
    tooManyCodeAttempts: "Trop d'essais.",
    accountLocked: "Compte verrouillé.",
    twoFactorExpired: "Connexion expirée.",
    invalidToken: "Lien invalide.",
    unknown: "Une erreur est survenue.",
    rateLimited: "Trop de tentatives. Réessayez dans {seconds} s.",
    rateLimitedWithoutDelay: "Trop de tentatives. Réessayez plus tard.",
  },
};
