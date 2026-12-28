import Link from "next/link";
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
  filterTitle?: string;
  activeCategoryId?: string;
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
  filterTitle,
  activeCategoryId,
}: BlogIndexTemplateProps) {
  return (
    <>
      <HomeHero />
      <div className={styles.page}>
        {demo && <p className={styles.demoNotice}>Démonstration — données fictives</p>}
        <main className={styles.main} id="main-content" tabIndex={-1}>
          <TopicList
            demo={demo}
            filterTitle={filterTitle}
            hasError={topicError}
            hasNext={hasNext}
            hasPrevious={hasPrevious}
            id="contenu"
            offset={offset}
            tabIndex={-1}
            topics={topics}
          />
          <div className={styles.aside}>
            <CategoryList activeId={activeCategoryId} categories={categories} filterable={!demo} hasError={categoryError} />
            <div className={styles.invite}>
              <p><strong>Une question, une idée, un projet ?</strong></p>
              <p>Partagez-le avec la communauté ESTM.</p>
              <Link href="/sujets/nouveau">Lancer une discussion</Link>
            </div>
          </div>
        </main>
      </div>
    </>
  );
}
