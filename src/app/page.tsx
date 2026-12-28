import { BlogIndexTemplate } from "@/components/templates/blog-index-template/blog-index-template";
import { publicTopicRepository, TOPICS_PER_PAGE } from "@/features/topics/topic-repository";
import type { Category, Topic, TopicPage } from "@/domain/blog";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function requestedOffset(value: string | string[] | undefined): number {
  if (typeof value !== "string" || !/^\d+$/.test(value)) return 0;
  const parsed = Number(value);
  return Number.isSafeInteger(parsed) ? Math.floor(parsed / TOPICS_PER_PAGE) * TOPICS_PER_PAGE : 0;
}

export default async function Home({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const offset = requestedOffset(params.offset);
  const [categoryResult, topicResult] = await Promise.allSettled([
    publicTopicRepository.listCategories(),
    publicTopicRepository.listTopics(offset),
  ]);
  const categories: Category[] = categoryResult.status === "fulfilled" ? categoryResult.value : [];
  const topicPage: TopicPage | undefined =
    topicResult.status === "fulfilled" ? topicResult.value : undefined;
  const topics: Topic[] = topicPage?.items ?? [];

  return (
    <BlogIndexTemplate
      categories={categories}
      categoryError={categoryResult.status === "rejected"}
      hasNext={topicPage?.hasNext}
      hasPrevious={topicPage?.hasPrevious}
      offset={offset}
      topicError={topicResult.status === "rejected"}
      topics={topics}
    />
  );
}
