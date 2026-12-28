import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { demoTopics } from "@/data/demo-content";
import { TopicList } from "./topic-list";

describe("TopicList", () => {
  it("rend un lien accessible pour chaque sujet", () => {
    render(<TopicList topics={demoTopics} />);

    expect(screen.getAllByRole("article")).toHaveLength(4);
    expect(screen.getByRole("link", { name: /forum estm/i })).toBeInTheDocument();
  });

  it("rend un état vide explicite", () => {
    render(<TopicList topics={[]} />);

    expect(screen.getByText(/aucun sujet/i)).toBeInTheDocument();
    expect(screen.queryByRole("article")).not.toBeInTheDocument();
  });

  it("affiche une erreur distincte sans substituer les données fictives", () => {
    render(<TopicList hasError topics={[]} />);

    expect(screen.getByRole("alert")).toHaveTextContent(/ne remplacent pas la réponse/i);
    expect(screen.getByRole("link", { name: /démonstration séparée/i })).toHaveAttribute("href", "/demo");
    expect(screen.queryByRole("article")).not.toBeInTheDocument();
  });

  it("rend la pagination avec les offsets attendus et sans total", () => {
    const { rerender } = render(
      <TopicList hasNext offset={20} hasPrevious topics={demoTopics.slice(0, 1)} />,
    );

    expect(screen.getByRole("link", { name: "Page précédente" })).toHaveAttribute("href", "/?offset=0");
    expect(screen.getByRole("link", { name: "Page suivante" })).toHaveAttribute("href", "/?offset=40");
    expect(screen.queryByText(/\d+ sujets? sur/i)).not.toBeInTheDocument();

    rerender(<TopicList hasPrevious offset={20} topics={[]} />);
    expect(screen.queryByRole("link", { name: "Page suivante" })).not.toBeInTheDocument();
  });
});
