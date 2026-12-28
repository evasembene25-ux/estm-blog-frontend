import Link from "next/link";
import type { Category } from "@/domain/blog";
import { categoryIcon, Icon } from "@/components/atoms/icon/icon";
import { CategoryLabel } from "@/components/molecules/category-label/category-label";
import styles from "./category-list.module.css";

type CategoryListProps = {
  categories: Category[];
  hasError?: boolean;
  activeId?: string;
  filterable?: boolean;
};

export function CategoryList({ categories, hasError = false, activeId, filterable = false }: CategoryListProps) {
  return (
    <section aria-labelledby="categories-heading" className={styles.list} id="categories">
      <h2 id="categories-heading">Catégories</h2>
      {hasError ? (
        <p role="alert">Les catégories publiques sont momentanément indisponibles.</p>
      ) : categories.length === 0 ? (
        <p>Aucune catégorie n’est disponible pour le moment.</p>
      ) : (
        <ul>
          {categories.map((category) => {
            const content = (
              <>
                <span aria-hidden="true" className={styles.icon}><Icon name={categoryIcon(category.name)} /></span>
                <CategoryLabel color={category.color} name={category.name} />
              </>
            );
            return (
              <li key={category.id}>
                {filterable ? (
                  <Link aria-current={activeId === category.id ? "true" : undefined} className={styles.row} href={`/?categorie=${encodeURIComponent(category.id)}#contenu`}>
                    {content}
                  </Link>
                ) : (
                  <span className={styles.row}>{content}</span>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
