import { type Dictionary, t } from "intlayer";

const resetEmailContent = {
  key: "reset-email",
  content: {
    title: t({ fr: "Réinitialisez votre mot de passe", en: "Reset your password" }),
    intro: t({
      fr: "Vous avez demandé à réinitialiser le mot de passe de votre compte Stolos. Cliquez sur le bouton ci-dessous pour en choisir un nouveau. Ce lien expire dans une heure.",
      en: "You asked to reset the password of your Stolos account. Click the button below to choose a new one. This link expires in one hour.",
    }),
    button: t({ fr: "Choisir un nouveau mot de passe", en: "Choose a new password" }),
    ignore: t({
      fr: "Si vous n'êtes pas à l'origine de cette demande, ignorez ce courriel : votre mot de passe restera inchangé.",
      en: "If you did not make this request, ignore this email: your password will stay unchanged.",
    }),
    fallback: t({
      fr: "Si le bouton ne fonctionne pas, copiez ce lien dans votre navigateur :",
      en: "If the button does not work, copy this link into your browser:",
    }),
    footer: t({
      fr: "Ceci est un message automatique de Histia. Merci de ne pas y répondre.",
      en: "This is an automatic message from Histia. Please do not reply.",
    }),
    empty: {
      title: t({ fr: "Aucun courriel de réinitialisation", en: "No reset email" }),
      description: t({
        fr: "Demandez un lien depuis « Mot de passe oublié ? » : le dernier courriel envoyé s'affichera ici.",
        en: "Request a link from “Forgot your password?”: the latest email sent will show here.",
      }),
    },
  },
} satisfies Dictionary;

export default resetEmailContent;
