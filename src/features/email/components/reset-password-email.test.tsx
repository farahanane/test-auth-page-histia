import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { ResetEmailText } from "../email-text";
import { ResetPasswordEmail } from "./reset-password-email";

const text: ResetEmailText = {
  title: "Réinitialisez votre mot de passe",
  intro: "Nous avons reçu une demande de réinitialisation du mot de passe de votre compte Stolos. Ce lien expire dans une heure.",
  button: "Choisir un nouveau mot de passe",
  ignore: "Si vous n'êtes pas à l'origine de cette demande, vous pouvez ignorer ce message : votre mot de passe reste inchangé.",
  fallback: "Ou copiez ce lien dans votre navigateur :",
  footer: "Ceci est un message automatique de Histia. Merci de ne pas y répondre.",
};

const href = "http://localhost:3000/api/auth/reset-password/Abc123?callbackURL=%2Ffr%2Freset-password";

describe("ResetPasswordEmail", () => {
  it("renders the designed email in the link's language", () => {
    render(<ResetPasswordEmail text={text} href={href} locale="fr" />);
    const email = screen.getByRole("article");
    expect(email).toHaveAttribute("lang", "fr");
    expect(screen.getByRole("heading", { name: "Réinitialisez votre mot de passe" })).toBeInTheDocument();
    expect(email).toHaveTextContent("Ce lien expire dans une heure.");
    expect(email).toHaveTextContent(text.ignore);
    expect(email).toHaveTextContent(text.footer);
    expect(screen.getByRole("img", { name: "Stolos" })).toBeInTheDocument();
  });

  it("links the button and the raw link to the real reset link", () => {
    render(<ResetPasswordEmail text={text} href={href} locale="fr" />);
    expect(screen.getByRole("link", { name: "Choisir un nouveau mot de passe" })).toHaveAttribute("href", href);
    expect(screen.getByRole("link", { name: href })).toHaveAttribute("href", href);
  });
});
