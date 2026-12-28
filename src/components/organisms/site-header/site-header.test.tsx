import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { SiteHeader } from "./site-header";

describe("SiteHeader", () => {
  it("expose l’identité textuelle, le lien d’évitement et les seules destinations réelles", () => {
    render(<SiteHeader />);

    const brandLink = screen.getByRole("link", { name: /blog officiel de l’estm.*accueil/i });
    expect(brandLink).toHaveAttribute("href", "/");
    expect(
      within(brandLink).getByRole("img", { name: "Logo de l’ESTM" }).getAttribute("src"),
    ).toMatch(/(?:%2Fimages%2F|\/images\/)estm-logo\.png/);
    expect(screen.getByRole("link", { name: "Aller au contenu" })).toHaveAttribute("href", "#main-content");

    const navigation = screen.getByRole("navigation", { name: "Navigation principale" });
    expect(within(navigation).getByRole("link", { name: "Publications" })).toHaveAttribute("href", "/#contenu");
    expect(within(navigation).getByRole("link", { name: "Catégories" })).toHaveAttribute("href", "/#categories");
    expect(within(navigation).getAllByRole("link")).toHaveLength(2);
    expect(screen.queryByRole("search")).not.toBeInTheDocument();
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });
});
