import Link from "next/link";
import type { Topic } from "@/domain/blog";
import { CategoryLabel } from "@/components/molecules/category-label/category-label";
import styles from "./topic-card.module.css";

type TopicCardProps = {
  topic: Topic;
};

export function TopicCard({ topic }: TopicCardProps) {
  const href = topic.slug ? `/demo/topics/${topic.slug}` : `/topics/${topic.id}`;

  return (
    <article className={styles.card}>
      <CategoryLabel color={topic.category.color} name={topic.category.name} />
      <h3><Link href={href}>{topic.title}</Link></h3>
      {topic.excerpt ? <p>{topic.excerpt}</p> : null}
      <p className={styles.meta}>
        Par {topic.author.displayName}
        {topic.commentCount !== undefined
          ? ` · ${topic.commentCount} commentaire${topic.commentCount === 1 ? "" : "s"}`
          : null}
      </p>
    </article>
  );
}
