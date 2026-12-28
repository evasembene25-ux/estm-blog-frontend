"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import styles from "./logout-button.module.css";

export function LogoutButton() {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");

  async function signOut() {
    if (pending) return;
    setPending(true);
    setMessage("");
    try {
      const response = await fetch("/api/auth/logout", {
        method: "POST",
        headers: { accept: "application/json" },
        cache: "no-store",
      });
      const reply: unknown = await response.json().catch(() => undefined);
      const replyMessage = (
        typeof reply === "object"
        && reply !== null
        && "message" in reply
        && typeof reply.message === "string"
      ) ? reply.message : "La déconnexion n’a pas pu être vérifiée.";
      if (response.ok) {
        setMessage(replyMessage);
        router.refresh();
      } else {
        setMessage(replyMessage);
      }
    } catch {
      setMessage("La réponse du site n’a pas pu être reçue. Actualisez la page pour vérifier la session.");
    } finally {
      setPending(false);
    }
  }

  return (
    <span className={styles.control}>
      <button disabled={pending} onClick={signOut} type="button">
        {pending ? "Déconnexion…" : "Se déconnecter"}
      </button>
      {message && <span aria-live="polite" className={styles.message} role="status">{message}</span>}
    </span>
  );
}
