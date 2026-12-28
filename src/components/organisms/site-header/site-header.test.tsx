import { render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { SiteHeader } from "./site-header";
import { AccountMenu } from "@/components/molecules/account-menu/account-menu";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ refresh: vi.fn(), replace: vi.fn() }),
}));

describe("SiteHeader", () => {
  it("propose la connexion quand aucun membre n’est chargé", () => {
    render(<SiteHeader account={<AccountMenu member={null} />} />);

    const brandLink = screen.getByRole("link", { name: /blog officiel de l’estm.*accueil/i });
    expect(brandLink).toHaveAttribute("href", "/");
    expect(
      within(brandLink).getByRole("img", { name: "Logo de l’ESTM" }).getAttribute("src"),
    ).toMatch(/(?:%2Fimages%2F|\/images\/)estm-logo\.png/);
    expect(screen.getByRole("link", { name: "Aller au contenu" })).toHaveAttribute("href", "#main-content");

    const navigation = screen.getByRole("navigation", { name: "Navigation principale" });
    expect(within(navigation).getByRole("link", { name: "Publications" })).toHaveAttribute("href", "/#contenu");
    expect(within(navigation).getByRole("link", { name: "Catégories" })).toHaveAttribute("href", "/#categories");
    expect(screen.getByRole("link", { name: "Se connecter" })).toHaveAttribute("href", "/connexion");
    expect(within(navigation).getAllByRole("link")).toHaveLength(5);
    expect(screen.getByRole("search")).toHaveAttribute("action", "/");
    expect(screen.getByRole("link", { name: "S’inscrire" })).toHaveAttribute("href", "/inscription");
  });

  it("affiche le nom du membre et son action de déconnexion", () => {
    render(<SiteHeader account={(
      <AccountMenu member={{
        id: 8,
        email: "private@example.test",
        display_name: "Membre fixture",
        role: "member",
      }} />
    )} />);

    expect(screen.getByText("Membre fixture")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Se déconnecter" })).toBeInTheDocument();
    expect(screen.queryByText("private@example.test")).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Se connecter" })).not.toBeInTheDocument();
  });
});
