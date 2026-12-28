"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useContribution } from "./use-contribution";
import styles from "./contribution-form.module.css";

export function CommentForm({ topicId, parentId }: { topicId: number; parentId?: number }) {
  const router = useRouter();
  const [done, setDone] = useState(false);
  const { submit, pending, message, locked } = useContribution(
    `/api/topics/${topicId}/comments`,
    (values) => ({ body: String(values.get("body") ?? ""), parent_id: parentId }),
    (_id, form) => {
      form.reset();
      setDone(true);
      router.refresh();
    },
  );

  return (
    <form aria-busy={pending} className={styles.form} onChange={() => setDone(false)} onSubmit={submit}>
      <label className={styles.field}>
        {parentId ? "Votre réponse" : "Votre commentaire"}
        <textarea maxLength={5000} name="body" required rows={parentId ? 3 : 4} />
      </label>
      {message && <p className={styles.error} role="alert">{message}</p>}
      {done && <p role="status">Votre message est publié.</p>}
      <button disabled={pending || locked} type="submit">{pending ? "Envoi…" : "Publier"}</button>
    </form>
  );
}
