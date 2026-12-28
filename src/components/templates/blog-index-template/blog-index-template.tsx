import type { Category, Topic } from "@/domain/blog";
import { HomeHero } from "@/components/organisms/home-hero/home-hero";
import { CategoryList } from "@/components/organisms/category-list/category-list";
import { TopicList } from "@/components/organisms/topic-list/topic-list";
import styles from "./blog-index-template.module.css";

type BlogIndexTemplateProps = {
  categories: Category[];
  topics: Topic[];
  categoryError?: boolean;
  topicError?: boolean;
  hasNext?: boolean;
  hasPrevious?: boolean;
  offset?: number;
  demo?: boolean;
};

export function BlogIndexTemplate({
  categories,
  topics,
  categoryError = false,
  topicError = false,
  hasNext = false,
  hasPrevious = false,
  offset = 0,
  demo = false,
}: BlogIndexTemplateProps) {
  return (
    <>
      <HomeHero />
      <div className={styles.page}>
        {demo && <p className={styles.demoNotice}>Démonstration — données fictives</p>}
        <main className={styles.main} id="main-content" tabIndex={-1}>
          <TopicList
            demo={demo}
            hasError={topicError}
            hasNext={hasNext}
            hasPrevious={hasPrevious}
            id="contenu"
            offset={offset}
            tabIndex={-1}
            topics={topics}
          />
          <CategoryList categories={categories} hasError={categoryError} />
        </main>
      </div>
    </>
  );
}
