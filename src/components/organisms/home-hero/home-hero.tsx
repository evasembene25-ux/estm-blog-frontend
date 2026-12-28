import Link from "next/link";
import styles from "./home-hero.module.css";

export function HomeHero() {
  return (
    <section aria-labelledby="home-hero-title" className={styles.hero}>
      <div className={styles.content}>
        <h1 id="home-hero-title">Échangez, apprenez et partagez avec la communauté ESTM</h1>
        <p>
          Un espace de discussion, de partage de connaissances et d’actualités pour les
          étudiants, enseignants et alumni.
        </p>
        <div className={styles.actions}>
          <Link className={styles.primaryAction} href="/#contenu">
            Découvrir les sujets
          </Link>
          <Link className={styles.secondaryAction} href="/inscription">
            Rejoindre la communauté
          </Link>
        </div>
      </div>
    </section>
  );
}
