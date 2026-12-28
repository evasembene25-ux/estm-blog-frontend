import type { Topic } from "@/domain/blog";

const normalize = (value: string) => value.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

// L’API ne propose pas de recherche : le serveur du site filtre les sujets récents.
export function filterTopics(topics: Topic[], query: string, categoryId?: string): Topic[] {
  const wanted = normalize(query.trim());
  return topics.filter((topic) => (
    (!categoryId || topic.category.id === categoryId)
    && (!wanted || normalize(`${topic.title} ${topic.body} ${topic.category.name}`).includes(wanted))
  ));
}
