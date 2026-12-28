import { demoTopics } from "@/data/demo-content";

export const demoTopicRepository = {
  async list() { return demoTopics; },
  async findBySlug(slug: string) { return demoTopics.find((topic) => topic.slug === slug); },
};
