import type { Category } from "@/domain/blog";
import { CategoryLabel } from "@/components/molecules/category-label/category-label";
import styles from "./category-list.module.css";

type CategoryListProps = {
  categories: Category[];
  hasError?: boolean;
};

export function CategoryList({ categories, hasError = false }: CategoryListProps) {
  return (
    <section aria-labelledby="categories-heading" className={styles.list} id="categories">
      <h2 id="categories-heading">Catégories</h2>
      {hasError ? (
        <p role="alert">Les catégories publiques sont momentanément indisponibles.</p>
      ) : categories.length === 0 ? (
        <p>Aucune catégorie n’est disponible pour le moment.</p>
      ) : (
        <ul>
          {categories.map((category) => (
            <li key={category.id}>
              <CategoryLabel color={category.color} name={category.name} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
