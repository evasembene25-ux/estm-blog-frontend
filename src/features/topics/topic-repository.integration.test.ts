import { describe, expect, it } from "vitest";
import { demoTopicRepository } from "./demo-topic-repository";

describe("demoTopicRepository", () => {
  it("relie la liste et le detail a la meme source", async () => {
    const topics = await demoTopicRepository.list();
    const firstTopic = topics[0];
    if (!firstTopic?.slug) throw new Error("Le sujet de démonstration doit avoir son slug.");
    await expect(demoTopicRepository.findBySlug(firstTopic.slug)).resolves.toEqual(firstTopic);
  });

  it("ne fabrique pas de sujet pour un slug inconnu", async () => {
    await expect(demoTopicRepository.findBySlug("sujet-inconnu")).resolves.toBeUndefined();
  });
});
