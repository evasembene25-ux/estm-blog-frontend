import Link from "next/link";
import type { CSSProperties } from "react";
import type { Topic } from "@/domain/blog";
import { categoryIcon, Icon } from "@/components/atoms/icon/icon";
import { CategoryLabel } from "@/components/molecules/category-label/category-label";
import styles from "./topic-card.module.css";

const dateFormat = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

function formatDate(value: string | undefined): string | undefined {
  const date = value ? new Date(value) : undefined;
  return date && !Number.isNaN(date.getTime()) ? dateFormat.format(date) : undefined;
}

export function TopicCard({ topic }: { topic: Topic }) {
  const href = topic.slug ? `/demo/topics/${topic.slug}` : `/topics/${topic.id}`;
  const date = formatDate(topic.publishedAt);
  const excerpt = topic.excerpt ?? (topic.body.length > 140 ? `${topic.body.slice(0, 140).trimEnd()}…` : topic.body);
  const tint = { "--category-color": topic.category.color } as CSSProperties;

  return (
    <article className={styles.card} style={tint}>
      <div aria-hidden="true" className={styles.thumb}>
        <Icon large name={categoryIcon(topic.category.name)} />
      </div>
      <div className={styles.body}>
        <CategoryLabel color={topic.category.color} name={topic.category.name} />
        <h3><Link href={href}>{topic.title}</Link></h3>
        <p className={styles.excerpt}>{excerpt}</p>
        <p className={styles.meta}>
          <span aria-hidden="true" className={styles.avatar}>{topic.author.displayName.charAt(0).toUpperCase()}</span>
          <span>Par {topic.author.displayName}</span>
          {date && <span>· {date}</span>}
          {topic.commentCount !== undefined && (
            <span>· {topic.commentCount} commentaire{topic.commentCount === 1 ? "" : "s"}</span>
          )}
        </p>
      </div>
    </article>
  );
}
