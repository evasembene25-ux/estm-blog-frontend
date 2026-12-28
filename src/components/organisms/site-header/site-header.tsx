import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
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
        </Link>
      </div>
      <nav aria-label="Navigation principale" className={styles.navigation}>
        <div className={styles.navigationInner}>
          <Link href="/#contenu">Publications</Link>
          <Link href="/#categories">Catégories</Link>
          {account}
        </div>
      </nav>
    </header>
  );
}
