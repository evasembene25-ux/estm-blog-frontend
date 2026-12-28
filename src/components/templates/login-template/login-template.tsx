import { LoginForm } from "@/components/organisms/login-form/login-form";
import styles from "./login-template.module.css";

export function LoginTemplate({ returnTo }: { returnTo: string }) {
  return (
    <main className={styles.main} id="main-content" tabIndex={-1}>
      <header className={styles.intro}>
        <h1>Se connecter au blog ESTM</h1>
        <p>Connectez-vous avec les identifiants de votre compte membre.</p>
      </header>
      <LoginForm returnTo={returnTo} />
    </main>
  );
}
