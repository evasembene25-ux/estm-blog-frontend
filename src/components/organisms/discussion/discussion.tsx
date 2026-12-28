import Link from "next/link";
import type { Comment } from "@/domain/blog";
import { CommentForm } from "@/components/organisms/contribution-form/comment-form";
import styles from "./discussion.module.css";

type DiscussionProps = { topicId: number; comments: Comment[]; canWrite: boolean };

export function Discussion({ topicId, comments, canWrite }: DiscussionProps) {
  const authors = new Map(comments.map((comment) => [comment.id, comment.author.displayName]));
  return (
    <>
      {comments.length === 0 ? (
        <p>Aucun commentaire pour le moment.</p>
      ) : (
        <ul className={styles.list}>
          {comments.map((comment) => (
            <li key={comment.id}>
              {comment.parentId && <p className={styles.meta}>En réponse à {authors.get(comment.parentId) ?? "un message"}</p>}
              <p>{comment.body}</p>
              <p className={styles.meta}>Par {comment.author.displayName}</p>
              {canWrite && (
                <details>
                  <summary>Répondre</summary>
                  <CommentForm parentId={Number(comment.id)} topicId={topicId} />
                </details>
              )}
            </li>
          ))}
        </ul>
      )}
      {canWrite ? (
        <CommentForm topicId={topicId} />
      ) : (
        <p><Link href={`/connexion?returnTo=%2Ftopics%2F${topicId}`}>Connectez-vous pour commenter</Link></p>
      )}
    </>
  );
}
