import { type Dictionary, t } from "intlayer";

const authContent = {
  key: "auth",
  content: {
    loading: t({ fr: "Chargement…", en: "Loading…" }),
    passwordChanged: t({
      fr: "Votre mot de passe a été modifié. Connectez-vous avec le nouveau.",
      en: "Your password has been changed. Sign in with the new one.",
    }),
    twoFactor: {
      title: t({ fr: "Confirmez votre identité", en: "Confirm your identity" }),
      codeLabel: t({ fr: "Code de vérification", en: "Verification code" }),
      digitLabel: t({ fr: "Chiffre {position} sur 6", en: "Digit {position} of 6" }),
      instructions: {
        app: t({
          fr: "Saisissez le code à six chiffres affiché dans votre application d'authentification.",
          en: "Enter the six-digit code shown in your authenticator app.",
        }),
        appAndEmail: t({
          fr: "Saisissez le code à six chiffres envoyé à l'adresse courriel de votre compte, ou le code affiché dans votre application d'authentification.",
          en: "Enter the six-digit code sent to your account's email address, or the code shown in your authenticator app.",
        }),
        email: t({
          fr: "Saisissez le code à six chiffres envoyé à l'adresse courriel de votre compte. S'il expire, demandez un nouveau code.",
          en: "Enter the six-digit code sent to your account's email address. If it expires, request a new code.",
        }),
      },
      useRecoveryCode: t({ fr: "Utiliser un code de récupération", en: "Use a recovery code" }),
      sendEmailCode: t({ fr: "Envoyer un code par courriel", en: "Send a code by email" }),
      resendEmailCode: t({ fr: "Renvoyer un code", en: "Resend a code" }),
      countdown: t({ fr: "({seconds}s)", en: "({seconds}s)" }),
      emailCodeSent: t({
        fr: "Un code a été envoyé à l'adresse courriel de votre compte.",
        en: "A code has been sent to your account's email address.",
      }),
      recovery: {
        title: t({ fr: "Saisissez un code de récupération", en: "Enter a recovery code" }),
        label: t({ fr: "Code de récupération", en: "Recovery code" }),
        submit: t({ fr: "Valider et se connecter", en: "Confirm and sign in" }),
        useVerificationCode: t({ fr: "Utiliser un code de vérification", en: "Use a verification code" }),
        hint: t({
          fr: "Utilisez l'un des codes de récupération sauvegardés lors de l'activation de la vérification en deux étapes. Chaque code est à usage unique.",
          en: "Use one of the recovery codes you saved when you turned on two-step verification. Each code can only be used once.",
        }),
      },
    },
    restartNotices: {
      expired: t({
        fr: "Votre tentative de connexion a expiré. Connectez-vous à nouveau.",
        en: "Your sign-in attempt has expired. Please sign in again.",
      }),
      tooManyAttempts: t({
        fr: "Trop d'essais avec ce code. Connectez-vous à nouveau.",
        en: "Too many attempts with this code. Please sign in again.",
      }),
    },
    tabs: {
      label: t({ fr: "Connexion ou inscription", en: "Sign in or sign up" }),
      signIn: t({ fr: "Connexion", en: "Sign in" }),
      signUp: t({ fr: "Inscription", en: "Sign up" }),
    },
    signIn: {
      title: t({ fr: "Ravi de vous revoir sur Stolos !", en: "Welcome back to Stolos!" }),
      subtitle: t({ fr: "Connectez-vous à votre compte", en: "Sign in to your account" }),
      forgotPassword: t({ fr: "Mot de passe oublié ?", en: "Forgot your password?" }),
      // Figma label kept on purpose (CLAR-7).
      submit: t({ fr: "S'inscrire", en: "Sign up" }),
    },
    signUp: {
      title: t({ fr: "Bienvenue sur Stolos !", en: "Welcome to Stolos!" }),
      subtitle: t({ fr: "Créez votre compte", en: "Create your account" }),
      submit: t({ fr: "Créer mon compte", en: "Create my account" }),
    },
    legal: {
      label: t({ fr: "Informations légales", en: "Legal information" }),
      terms: t({ fr: "Conditions d'utilisation", en: "Terms of use" }),
      privacy: t({ fr: "Politique de confidentialité", en: "Privacy policy" }),
    },
    fields: {
      email: t({ fr: "Adresse courriel", en: "Email address" }),
      password: t({ fr: "Mot de passe", en: "Password" }),
      confirmPassword: t({ fr: "Confirmez le mot de passe", en: "Confirm password" }),
      showPassword: t({ fr: "Afficher le mot de passe", en: "Show password" }),
      hidePassword: t({ fr: "Masquer le mot de passe", en: "Hide password" }),
    },
    validation: {
      emailRequired: t({ fr: "Saisissez votre adresse courriel.", en: "Enter your email address." }),
      emailInvalid: t({ fr: "Saisissez une adresse courriel valide.", en: "Enter a valid email address." }),
      passwordRequired: t({ fr: "Saisissez votre mot de passe.", en: "Enter your password." }),
      passwordTooShort: t({
        fr: "Le mot de passe doit contenir au moins 8 caractères.",
        en: "The password must be at least 8 characters long.",
      }),
      passwordTooLong: t({
        fr: "Le mot de passe doit contenir au plus 128 caractères.",
        en: "The password must be at most 128 characters long.",
      }),
      passwordConfirmationRequired: t({ fr: "Confirmez votre mot de passe.", en: "Confirm your password." }),
      passwordsDoNotMatch: t({ fr: "Les mots de passe ne correspondent pas.", en: "The passwords do not match." }),
      recoveryCodeRequired: t({ fr: "Saisissez un code de récupération.", en: "Enter a recovery code." }),
      recoveryCodeInvalid: t({
        fr: "Un code de récupération a le format xxxxx-xxxxx.",
        en: "A recovery code looks like xxxxx-xxxxx.",
      }),
    },
    errors: {
      invalidCredentials: t({
        fr: "Adresse courriel ou mot de passe incorrect.",
        en: "Incorrect email address or password.",
      }),
      emailTaken: t({
        fr: "Un compte existe déjà avec cette adresse courriel.",
        en: "An account already exists with this email address.",
      }),
      passwordTooShort: t({
        fr: "Le mot de passe doit contenir au moins 8 caractères.",
        en: "The password must be at least 8 characters long.",
      }),
      passwordTooLong: t({
        fr: "Le mot de passe doit contenir au plus 128 caractères.",
        en: "The password must be at most 128 characters long.",
      }),
      invalidCode: t({ fr: "Ce code est invalide ou a expiré.", en: "This code is invalid or has expired." }),
      invalidRecoveryCode: t({
        fr: "Ce code de récupération est invalide ou a déjà été utilisé.",
        en: "This recovery code is invalid or has already been used.",
      }),
      emailCodeExpired: t({
        fr: "Ce code a expiré. Demandez un nouveau code.",
        en: "This code has expired. Request a new code.",
      }),
      tooManyCodeAttempts: t({
        fr: "Trop d'essais avec ce code. Demandez un nouveau code.",
        en: "Too many attempts with this code. Request a new code.",
      }),
      accountLocked: t({
        fr: "Trop d'échecs : le compte est temporairement bloqué. Réessayez dans 15 minutes.",
        en: "Too many failures: the account is temporarily locked. Try again in 15 minutes.",
      }),
      twoFactorExpired: t({
        fr: "Votre tentative de connexion a expiré. Connectez-vous à nouveau.",
        en: "Your sign-in attempt has expired. Please sign in again.",
      }),
      invalidToken: t({
        fr: "Ce lien est invalide, a expiré ou a déjà été utilisé.",
        en: "This link is invalid, has expired or has already been used.",
      }),
      unknown: t({
        fr: "Une erreur est survenue. Réessayez dans un instant.",
        en: "Something went wrong. Please try again in a moment.",
      }),
      rateLimited: t({
        fr: "Trop de tentatives. Réessayez dans {seconds} s.",
        en: "Too many attempts. Try again in {seconds} s.",
      }),
      rateLimitedWithoutDelay: t({
        fr: "Trop de tentatives. Réessayez dans quelques instants.",
        en: "Too many attempts. Try again in a few moments.",
      }),
    },
  },
} satisfies Dictionary;

export default authContent;
