import { describe, expect, it } from "vitest";
import { demoTopics } from "@/data/demo-content";
import { filterTopics } from "./filter-topics";

describe("filterTopics", () => {
  it("cherche sans tenir compte des accents ni de la casse", () => {
    expect(filterTopics(demoTopics, "DEMONSTRATION d'un").map((topic) => topic.id)).toEqual(["topic-2"]);
    expect(filterTopics(demoTopics, "introuvable-xyz")).toEqual([]);
  });

  it("filtre par catégorie", () => {
    expect(filterTopics(demoTopics, "", "cat-tech").map((topic) => topic.id)).toEqual(["topic-3"]);
  });
});
