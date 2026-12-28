import styles from "./site-footer.module.css";

export function SiteFooter() {
  return (
    <footer className={styles.footer}>
      <div className={styles.inner}>
        <p>Blog officiel de l’ESTM</p>
      </div>
    </footer>
  );
}
