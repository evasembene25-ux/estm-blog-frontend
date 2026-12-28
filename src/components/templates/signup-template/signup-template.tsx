import { SignupForm } from "@/components/organisms/signup-form/signup-form";
import styles from "./signup-template.module.css";

export function SignupTemplate() {
  return (
    <main className={styles.main} id="main-content" tabIndex={-1}>
      <header className={styles.intro}>
        <h1>Rejoindre la communauté ESTM</h1>
        <p>
          Créez votre compte en deux étapes. La demande initiale ne confirme ni l’envoi
          d’un courriel ni la création d’un compte.
        </p>
      </header>
      <SignupForm />
    </main>
  );
}
