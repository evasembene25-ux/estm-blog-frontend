import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { Icon } from "@/components/atoms/icon/icon";
import styles from "./site-header.module.css";

export function SiteHeader({ account }: { account: ReactNode }) {
  return (
    <header className={styles.header}>
      <a className={styles.skipLink} href="#main-content">
        Aller au contenu
      </a>
      <div className={styles.identity}>
        <Link className={styles.brand} href="/" aria-label="Blog officiel de l’ESTM — accueil">
          <Image
            alt="Logo de l’ESTM"
            className={styles.brandLogo}
            height={1080}
            priority
            src="/images/estm-logo.png"
            unoptimized
            width={1080}
          />
          <span className={styles.brandText}>
            <strong>ESTM Blog</strong>
            <span>Le blog de la communauté ESTM</span>
          </span>
        </Link>
        <form action="/" className={styles.search} role="search">
          <input aria-label="Rechercher un sujet" maxLength={120} name="q" placeholder="Rechercher un sujet…" type="search" />
          <button aria-label="Lancer la recherche" type="submit"><Icon name="search" /></button>
        </form>
        <div className={styles.account}>{account}</div>
      </div>
      <nav aria-label="Navigation principale" className={styles.navigation}>
        <div className={styles.navigationInner}>
          <Link href="/"><Icon name="home" />Accueil</Link>
          <Link href="/#contenu"><Icon name="list" />Publications</Link>
          <Link href="/#categories"><Icon name="grid" />Catégories</Link>
          <Link href="/#a-propos"><Icon name="info" />À propos</Link>
          <Link className={styles.write} href="/sujets/nouveau"><Icon name="pen" />Écrire un sujet</Link>
        </div>
      </nav>
    </header>
  );
}
