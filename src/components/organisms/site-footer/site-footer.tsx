import styles from "./site-footer.module.css";

export function SiteFooter() {
  return (
    <footer className={styles.footer}>
      <div className={styles.inner}>
        <div id="a-propos">
          <p><strong>Blog officiel de l’ESTM</strong></p>
          <p>Un espace d’échange pour les étudiants, les enseignants et les alumni.</p>
        </div>
      </div>
    </footer>
  );
}
