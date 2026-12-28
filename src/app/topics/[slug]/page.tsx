import Link from "next/link";
import { Suspense } from "react";
import { notFound, redirect } from "next/navigation";
import { CategoryLabel } from "@/components/molecules/category-label/category-label";
import { Discussion } from "@/components/organisms/discussion/discussion";
import { currentMember } from "@/features/auth/auth-session";
import { demoTopicRepository } from "@/features/topics/demo-topic-repository";
import type { Comment } from "@/domain/blog";
import { publicTopicRepository } from "@/features/topics/topic-repository";
import styles from "./topic.module.css";

export const instant = false;

async function MemberDiscussion({ topicId, comments }: { topicId: number; comments: Comment[] }) {
  const member = await currentMember();
  return <Discussion canWrite={member !== null} comments={comments} topicId={topicId} />;
}

type TopicPageProps = {
  params: Promise<{ slug: string }>;
};

export default async function TopicPage({ params }: TopicPageProps) {
  const { slug } = await params;
  if (!/^\d+$/.test(slug)) {
    if (await demoTopicRepository.findBySlug(slug)) redirect(`/demo/topics/${slug}`);
    notFound();
  }
  const id = Number(slug);
  if (!Number.isSafeInteger(id) || id < 1) notFound();

  let topic;
  try {
    topic = await publicTopicRepository.findById(id);
  } catch {
    return (
      <main className={styles.page} id="main-content" tabIndex={-1}>
        <Link href="/">← Retour aux sujets</Link>
        <h1>Les sujets publics sont momentanément indisponibles</h1>
        <p role="alert">
          Le service public est momentanément indisponible. Réessayez plus tard.
        </p>
        <p>La démonstration reste accessible séparément ; elle ne remplace pas le contenu public.</p>
        <Link href="/demo">Ouvrir la démonstration</Link>
      </main>
    );
  }
  if (!topic) notFound();

  let comments: Comment[];
  let commentsError = false;
  try {
    comments = await publicTopicRepository.listComments(id);
  } catch {
    comments = [];
    commentsError = true;
  }

  return (
    <main className={styles.page} id="main-content" tabIndex={-1}>
      <Link href="/">← Retour aux sujets</Link>
      <article>
        <CategoryLabel color={topic.category.color} name={topic.category.name} />
        <h1>{topic.title}</h1>
        <p className={styles.meta}>Publié par {topic.author.displayName}</p>
        <p>{topic.body}</p>
      </article>
      <section aria-labelledby="comments-heading" className={styles.comments}>
        <h2 id="comments-heading">Commentaires</h2>
        {commentsError ? (
          <div role="alert">
            <p>Les commentaires sont momentanément indisponibles.</p>
            <Link href={`/topics/${id}`}>Réessayer</Link>
          </div>
        ) : (
          <Suspense fallback={<p>Chargement de la discussion…</p>}>
            <MemberDiscussion comments={comments} topicId={id} />
          </Suspense>
        )}
      </section>
    </main>
  );
}
