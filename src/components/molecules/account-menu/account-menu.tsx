import Link from "next/link";
import type { MemberProfile } from "@/domain/auth";
import { LogoutButton } from "@/components/atoms/logout-button/logout-button";
import styles from "./account-menu.module.css";

export function AccountMenu({ member }: { member: MemberProfile | null }) {
  if (!member) return <Link href="/connexion">Se connecter</Link>;
  return (
    <span className={styles.member}>
      <span>Connecté en tant que <strong>{member.display_name}</strong></span>
      <Link href="/sujets/nouveau">Nouveau sujet</Link>
      <LogoutButton />
    </span>
  );
}
