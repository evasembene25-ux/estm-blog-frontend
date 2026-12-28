import Link from "next/link";
import { notFound } from "next/navigation";
import { CategoryLabel } from "@/components/molecules/category-label/category-label";
import { demoTopicRepository } from "@/features/topics/demo-topic-repository";
import styles from "../../../topics/[slug]/topic.module.css";

export const instant = false;

type DemoTopicPageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateStaticParams() {
  const topics = await demoTopicRepository.list();
  return topics.map((topic) => ({ slug: topic.slug }));
}

export default async function DemoTopicPage({ params }: DemoTopicPageProps) {
  const { slug } = await params;
  const topic = await demoTopicRepository.findBySlug(slug);
  if (!topic) notFound();

  return (
    <main className={styles.page} id="main-content" tabIndex={-1}>
      <p className={styles.demoNotice}>Démonstration — données fictives</p>
      <Link href="/demo">← Retour aux sujets de démonstration</Link>
      <article>
        <CategoryLabel color={topic.category.color} name={topic.category.name} />
        <h1>{topic.title}</h1>
        <p className={styles.meta}>Publié par {topic.author.displayName}</p>
        <p>{topic.body}</p>
      </article>
      <section aria-labelledby="comments-heading" className={styles.comments}>
        <h2 id="comments-heading">Commentaires</h2>
        <p>Aucun commentaire pour le moment.</p>
      </section>
    </main>
  );
}
