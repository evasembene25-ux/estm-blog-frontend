import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { categories } from "@/data/demo-content";
import { CategoryList } from "./category-list";

describe("CategoryList", () => {
  it("présente les huit catégories comme une liste informative, sans navigation", () => {
    render(<CategoryList categories={categories} />);

    expect(screen.queryByRole("navigation")).not.toBeInTheDocument();

    const section = screen.getByRole("region", { name: "Catégories" });
    const items = within(section).getAllByRole("listitem");
    expect(items).toHaveLength(8);

    for (const category of categories) {
      const label = within(section).getByText(category.name);
      expect(label).toBeInTheDocument();
      expect(label.parentElement?.querySelector("[aria-hidden='true']")).toHaveStyle({
        "--category-color": category.color,
      });
    }
  });

  it("affiche erreur et vide explicitement sans substituer les catégories de démonstration", () => {
    const { rerender } = render(<CategoryList categories={[]} hasError />);
    expect(screen.getByRole("alert")).toHaveTextContent(/indisponibles/i);
    expect(screen.queryByRole("listitem")).not.toBeInTheDocument();

    rerender(<CategoryList categories={[]} />);
    expect(screen.getByText(/aucune catégorie/i)).toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });
});
