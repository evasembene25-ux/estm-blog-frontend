"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import styles from "./login-form.module.css";

type LoginReply = { message?: unknown };

function replyMessage(value: unknown): string | undefined {
  if (typeof value !== "object" || value === null || !("message" in value)) return undefined;
  return typeof value.message === "string" ? value.message : undefined;
}

function fallbackMessage(status: number): string {
  if (status === 401) return "L’adresse électronique ou le mot de passe est invalide.";
  if (status === 403) return "La connexion n’est pas autorisée pour ce compte.";
  if (status === 422) return "Vérifiez l’adresse électronique et le mot de passe.";
  if (status === 429) return "Trop de tentatives. Attendez avant de réessayer.";
  return "Le service de connexion est temporairement indisponible.";
}

export function LoginForm({ returnTo }: { returnTo: string }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");
  const feedbackRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    if (message) feedbackRef.current?.focus();
  }, [message]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const form = event.currentTarget;
    const values = new FormData(form);
    const payload = {
      email: String(values.get("email") ?? "").trim(),
      password: String(values.get("password") ?? ""),
    };

    setPending(true);
    setMessage("");
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { accept: "application/json", "content-type": "application/json" },
        body: JSON.stringify(payload),
        cache: "no-store",
      });
      let reply: LoginReply = {};
      try {
        reply = await response.json() as LoginReply;
      } catch {
        reply = {};
      }

      if (response.ok) {
        router.replace(returnTo);
        router.refresh();
      } else {
        setMessage(replyMessage(reply) ?? fallbackMessage(response.status));
      }
    } catch {
      setMessage("La réponse du site n’a pas pu être reçue. Vérifiez la connexion puis réessayez.");
    } finally {
      setPending(false);
    }
  }

  return (
    <section aria-labelledby="login-form-title" className={styles.formCard}>
      <h2 id="login-form-title">Connexion</h2>
      <form aria-busy={pending} onSubmit={submit}>
        <div className={styles.field}>
          <label htmlFor="login-email">Adresse électronique</label>
          <input
            autoComplete="email"
            id="login-email"
            name="email"
            required
            type="email"
          />
        </div>
        <div className={styles.field}>
          <label htmlFor="login-password">Mot de passe</label>
          <input
            autoComplete="current-password"
            id="login-password"
            maxLength={1024}
            name="password"
            required
            type="password"
          />
        </div>
        {message && (
          <p className={styles.error} ref={feedbackRef} role="alert" tabIndex={-1}>
            {message}
          </p>
        )}
        {pending && <p aria-live="polite">Connexion en cours…</p>}
        <button disabled={pending} type="submit">
          {pending ? "Connexion…" : "Se connecter"}
        </button>
      </form>
    </section>
  );
}
