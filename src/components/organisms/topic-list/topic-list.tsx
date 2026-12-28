import Link from "next/link";
import type { Topic } from "@/domain/blog";
import { TopicCard } from "@/components/molecules/topic-card/topic-card";
import styles from "./topic-list.module.css";

type TopicListProps = {
  topics: Topic[];
  id?: string;
  tabIndex?: number;
  hasError?: boolean;
  hasNext?: boolean;
  hasPrevious?: boolean;
  offset?: number;
  demo?: boolean;
  filterTitle?: string;
};

export function TopicList({
  topics,
  id,
  tabIndex,
  hasError = false,
  hasNext = false,
  hasPrevious = false,
  offset = 0,
  demo = false,
  filterTitle,
}: TopicListProps) {
  return (
    <section
      aria-labelledby="topics-heading"
      className={styles.contentTarget}
      id={id}
      tabIndex={tabIndex}
    >
      <div className={styles.headingRow}>
        <h2 id="topics-heading">{filterTitle ?? (demo ? "Sujets de démonstration" : "Sujets récents")}</h2>
        {filterTitle && <p>Parmi les 100 sujets les plus récents · <Link href="/">Tout afficher</Link></p>}
      </div>
      {hasError ? (
        <div className={styles.empty} role="alert">
          <p>Les sujets publics sont momentanément indisponibles. Les données de démonstration ne remplacent pas la réponse du service.</p>
          <a href="/demo">Consulter la démonstration séparée</a>
        </div>
      ) : topics.length === 0 ? (
        <p className={styles.empty}>{filterTitle ? "Aucun sujet ne correspond." : "Aucun sujet n’est disponible pour le moment."}</p>
      ) : (
        <div className={styles.list}>
          {topics.map((topic) => <TopicCard key={topic.id} topic={topic} />)}
        </div>
      )}
      {!demo && !hasError && !filterTitle && (
        <nav aria-label="Pagination des sujets" className={styles.pagination}>
          {hasPrevious ? <a href={`/?offset=${Math.max(0, offset - 20)}`}>Page précédente</a> : <span />}
          {hasNext ? <a href={`/?offset=${offset + 20}`}>Page suivante</a> : null}
        </nav>
      )}
    </section>
  );
}
