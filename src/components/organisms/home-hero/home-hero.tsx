import Link from "next/link";
import { Icon } from "@/components/atoms/icon/icon";
import styles from "./home-hero.module.css";

export function HomeHero() {
  return (
    <section aria-labelledby="home-hero-title" className={styles.hero}>
      <div className={styles.content}>
        <h1 id="home-hero-title">Échangez, apprenez et partagez avec la communauté <span className={styles.highlight}>ESTM</span></h1>
        <p>
          Un espace de discussion, de partage de connaissances et d’actualités pour les
          étudiants, enseignants et alumni.
        </p>
        <div className={styles.actions}>
          <Link className={styles.primaryAction} href="/#contenu">
            <Icon name="book" />Découvrir les sujets
          </Link>
          <Link className={styles.secondaryAction} href="/inscription">
            <Icon name="user" />Rejoindre la communauté
          </Link>
        </div>
      </div>
    </section>
  );
}
