import { BlogIndexTemplate } from "@/components/templates/blog-index-template/blog-index-template";
import { filterTopics } from "@/features/topics/filter-topics";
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
  const query = typeof params.q === "string" ? params.q.trim().slice(0, 120) : "";
  const categoryId = typeof params.categorie === "string" ? params.categorie : undefined;
  const filtering = query !== "" || categoryId !== undefined;
  const offset = filtering ? 0 : requestedOffset(params.offset);
  const [categoryResult, topicResult] = await Promise.allSettled([
    publicTopicRepository.listCategories(),
    filtering
      ? publicTopicRepository.listRecent().then((items): TopicPage => ({
          items: filterTopics(items, query, categoryId), offset: 0, hasNext: false, hasPrevious: false,
        }))
      : publicTopicRepository.listTopics(offset),
  ]);
  const categories: Category[] = categoryResult.status === "fulfilled" ? categoryResult.value : [];
  const topicPage: TopicPage | undefined =
    topicResult.status === "fulfilled" ? topicResult.value : undefined;
  const topics: Topic[] = topicPage?.items ?? [];

  const categoryName = categories.find((category) => category.id === categoryId)?.name;
  const filterTitle = !filtering ? undefined : query ? `Résultats pour « ${query} »` : categoryName ?? "Catégorie";

  return (
    <BlogIndexTemplate
      activeCategoryId={categoryId}
      filterTitle={filterTitle}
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
