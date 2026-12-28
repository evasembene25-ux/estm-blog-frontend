"use client";

import { useRouter } from "next/navigation";
import type { Category } from "@/domain/blog";
import { useContribution } from "./use-contribution";
import styles from "./contribution-form.module.css";

export function TopicForm({ categories }: { categories: Category[] }) {
  const router = useRouter();
  const { submit, pending, message, locked } = useContribution(
    "/api/topics",
    (values) => ({
      title: String(values.get("title") ?? ""),
      body: String(values.get("body") ?? ""),
      category_id: Number(values.get("category_id")),
    }),
    (id) => router.push(`/topics/${id}`),
  );

  return (
    <form aria-busy={pending} className={styles.form} onSubmit={submit}>
      <label className={styles.field}>
        Titre (4 à 180 caractères)
        <input maxLength={180} minLength={4} name="title" required />
      </label>
      <label className={styles.field}>
        Catégorie
        <select defaultValue="" name="category_id" required>
          <option disabled value="">Choisir une catégorie</option>
          {categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
        </select>
      </label>
      <label className={styles.field}>
        Message (10 caractères minimum)
        <textarea maxLength={20000} minLength={10} name="body" required rows={8} />
      </label>
      {message && <p className={styles.error} role="alert">{message}</p>}
      <button disabled={pending || locked} type="submit">{pending ? "Publication…" : "Publier le sujet"}</button>
    </form>
  );
}
