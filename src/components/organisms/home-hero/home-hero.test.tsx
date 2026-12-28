import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { HomeHero } from "./home-hero";

describe("HomeHero", () => {
  it("présente les textes exacts et les destinations réelles comme du contenu HTML", () => {
    render(<HomeHero />);

    expect(screen.getByRole("heading", {
      level: 1,
      name: "Échangez, apprenez et partagez avec la communauté ESTM",
    })).toBeInTheDocument();
    expect(screen.getByText(
      "Un espace de discussion, de partage de connaissances et d’actualités pour les étudiants, enseignants et alumni.",
    )).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Découvrir les sujets" })).toHaveAttribute(
      "href",
      "/#contenu",
    );
    expect(screen.getByRole("link", { name: "Rejoindre la communauté" })).toHaveAttribute(
      "href",
      "/inscription",
    );
  });
});
