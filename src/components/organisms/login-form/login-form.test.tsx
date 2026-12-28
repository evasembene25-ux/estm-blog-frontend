import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { LoginForm } from "./login-form";

const navigation = vi.hoisted(() => ({ replace: vi.fn(), refresh: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => navigation }));

afterEach(() => {
  vi.unstubAllGlobals();
  navigation.replace.mockReset();
  navigation.refresh.mockReset();
});

describe("LoginForm", () => {
  it("n’envoie que les identifiants et utilise le retour interne fourni", async () => {
    const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(
      Response.json({ member: { display_name: "Membre fixture" } }),
    );
    vi.stubGlobal("fetch", fetchMock);
    render(<LoginForm returnTo="/topics/4?tab=comments" />);

    fireEvent.change(screen.getByRole("textbox", { name: "Adresse électronique" }), {
      target: { value: "member@example.test" },
    });
    fireEvent.change(screen.getByLabelText("Mot de passe"), { target: { value: "synthetic-password" } });
    fireEvent.click(screen.getByRole("button", { name: "Se connecter" }));

    await waitFor(() => expect(navigation.replace).toHaveBeenCalledWith("/topics/4?tab=comments"));
    expect(fetchMock.mock.calls[0][1]?.body).toBe(JSON.stringify({
      email: "member@example.test",
      password: "synthetic-password",
    }));
    expect(fetchMock.mock.calls[0][1]?.body).not.toContain("returnTo");
    expect(navigation.refresh).toHaveBeenCalledOnce();
  });

  it("affiche une erreur sans perdre la saisie ni réafficher le mot de passe", async () => {
    vi.stubGlobal("fetch", vi.fn<typeof fetch>().mockResolvedValue(
      Response.json({ message: "L’adresse électronique ou le mot de passe est invalide." }, { status: 401 }),
    ));
    render(<LoginForm returnTo="/" />);
    const email = screen.getByRole("textbox", { name: "Adresse électronique" });
    const password = screen.getByLabelText("Mot de passe");
    fireEvent.change(email, { target: { value: "member@example.test" } });
    fireEvent.change(password, { target: { value: "synthetic-password" } });
    fireEvent.click(screen.getByRole("button", { name: "Se connecter" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("invalide");
    expect(email).toHaveValue("member@example.test");
    expect(password).toHaveValue("synthetic-password");
    expect(screen.getByRole("alert")).not.toHaveTextContent("synthetic-password");
    expect(navigation.replace).not.toHaveBeenCalled();
  });
});
