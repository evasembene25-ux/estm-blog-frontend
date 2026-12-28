import Link from "next/link";
import type { MemberProfile } from "@/domain/auth";
import { Icon } from "@/components/atoms/icon/icon";
import { LogoutButton } from "@/components/atoms/logout-button/logout-button";
import styles from "./account-menu.module.css";

export function AccountMenu({ member }: { member: MemberProfile | null }) {
  if (!member) {
    return (
      <span className={styles.member}>
        <Link className={styles.login} href="/connexion"><Icon name="user" />Se connecter</Link>
        <Link className={styles.signup} href="/inscription">S’inscrire</Link>
      </span>
    );
  }
  return (
    <span className={styles.member}>
      <span>Connecté en tant que <strong>{member.display_name}</strong></span>
      <LogoutButton />
    </span>
  );
}
