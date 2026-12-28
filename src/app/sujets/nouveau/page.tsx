import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { TopicForm } from "@/components/organisms/contribution-form/topic-form";
import { currentMember } from "@/features/auth/auth-session";
import { publicTopicRepository } from "@/features/topics/topic-repository";
import styles from "./new-topic.module.css";

export const metadata: Metadata = { title: "Nouveau sujet — Blog officiel de l’ESTM" };

async function NewTopicContent() {
  const member = await currentMember();
  if (!member) {
    return (
      <p>
        <Link href="/connexion?returnTo=%2Fsujets%2Fnouveau">Connectez-vous pour créer un sujet</Link>
      </p>
    );
  }
  const categories = await publicTopicRepository.listCategories().catch(() => []);
  if (categories.length === 0) {
    return <p role="alert">Les catégories sont indisponibles. Réessayez plus tard.</p>;
  }
  return <TopicForm categories={categories} />;
}

export default function NewTopicPage() {
  return (
    <main className={styles.page} id="main-content" tabIndex={-1}>
      <h1>Créer un sujet</h1>
      <Suspense fallback={<p>Chargement du formulaire…</p>}>
        <NewTopicContent />
      </Suspense>
    </main>
  );
}
