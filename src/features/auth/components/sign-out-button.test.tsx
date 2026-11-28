import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { authClientMock } from "../testing/auth-client-mock";
import { renderWithQuery } from "../testing/render-with-query";
import { SignOutButton } from "./sign-out-button";

vi.mock("@/lib/auth-client", async () => (await import("../testing/auth-client-mock")).authClientModule());

const navigation = vi.hoisted(() => ({ reloadTo: vi.fn() }));
vi.mock("@/lib/browser-navigation", () => navigation);

const renderButton = () =>
  renderWithQuery(<SignOutButton label="Se déconnecter" errorMessage="La déconnexion a échoué." loginHref="/fr/login" />);

beforeEach(() => {
  vi.resetAllMocks();
});

describe("SignOutButton", () => {
  it("ends the session and reloads on the login page, dropping all client state", async () => {
    authClientMock.signOut.mockResolvedValue({ data: { success: true }, error: null });
    const user = userEvent.setup();
    renderButton();
    await user.click(screen.getByRole("button", { name: "Se déconnecter" }));
    expect(authClientMock.signOut).toHaveBeenCalledOnce();
    expect(navigation.reloadTo).toHaveBeenCalledWith("/fr/login");
  });

  it("stays on the page with a message when sign-out fails", async () => {
    authClientMock.signOut.mockResolvedValue({ data: null, error: { status: 500 } });
    const user = userEvent.setup();
    renderButton();
    await user.click(screen.getByRole("button", { name: "Se déconnecter" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("La déconnexion a échoué.");
    expect(navigation.reloadTo).not.toHaveBeenCalled();
  });
});
