"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import styles from "./signup-form.module.css";

type SignupStep = "request" | "confirm";
type SignupState =
  | { step: SignupStep; status: "idle" }
  | { step: SignupStep; status: "pending" }
  | { step: SignupStep; status: "error"; message: string; field?: "code" }
  | { step: SignupStep; status: "uncertain"; message: string }
  | { step: "complete" };

type SignupReply = { message?: unknown; uncertain?: unknown };

function safeMessage(reply: SignupReply, fallback: string): string {
  return typeof reply.message === "string" ? reply.message : fallback;
}

export function SignupForm() {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<SignupState>({ step: "request", status: "idle" });
  const submitting = useRef(false);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const codeRef = useRef<HTMLInputElement>(null);
  const feedbackRef = useRef<HTMLParagraphElement>(null);
  const previousStep = useRef<SignupStep>("request");

  useEffect(() => {
    if (state.step === "complete") {
      headingRef.current?.focus();
    } else if (state.status === "idle" && state.step === "request" && previousStep.current === "confirm") {
      emailRef.current?.focus();
    } else if (state.status === "error" && state.field === "code") {
      codeRef.current?.focus();
    } else if (state.status === "error" || state.status === "uncertain") {
      feedbackRef.current?.focus();
    } else if (state.status === "idle" && state.step === "confirm") {
      headingRef.current?.focus();
    }
    if (state.step !== "complete") previousStep.current = state.step;
  }, [state]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting.current || state.step === "complete") return;

    const currentStep = state.step;
    const values = new FormData(event.currentTarget);
    const submittedEmail = currentStep === "request"
      ? String(values.get("email") ?? "").trim()
      : email;
    if (currentStep === "request") setEmail(submittedEmail);

    const payload = currentStep === "request"
      ? { step: "request", email: submittedEmail }
      : {
          step: "confirm",
          email: submittedEmail,
          code: String(values.get("code") ?? "").trim(),
          display_name: String(values.get("display_name") ?? "").trim(),
          password: String(values.get("password") ?? ""),
        };

    submitting.current = true;
    setState({ step: currentStep, status: "pending" });
    try {
      const response = await fetch("/api/signup", {
        method: "POST",
        headers: { "content-type": "application/json", accept: "application/json" },
        body: JSON.stringify(payload),
      });
      let reply: SignupReply = {};
      try {
        reply = await response.json() as SignupReply;
      } catch {
        reply = {};
      }

      if (currentStep === "request" && response.status === 202) {
        setState({ step: "confirm", status: "idle" });
      } else if (currentStep === "confirm" && response.status === 201) {
        setState({ step: "complete" });
      } else {
        const fallback = "La demande n’a pas abouti. Vérifiez les informations puis réessayez.";
        const field = currentStep === "confirm" && response.status === 400 ? "code" : undefined;
        if (reply.uncertain === true) {
          setState({
            step: currentStep,
            status: "uncertain",
            message: safeMessage(reply, "Le résultat est incertain. Aucune création n’est confirmée."),
          });
        } else {
          setState({
            step: currentStep,
            status: "error",
            message: safeMessage(reply, fallback),
            field,
          });
        }
      }
    } catch {
      setState({
        step: currentStep,
        status: "uncertain",
        message: "La réponse du site n’a pas pu être reçue. Le résultat est incertain ; ne renvoyez pas immédiatement cette demande.",
      });
    } finally {
      submitting.current = false;
    }
  }

  if (state.step === "complete") {
    return (
      <section aria-labelledby="signup-complete-title" className={styles.formCard}>
        <h2 id="signup-complete-title" ref={headingRef} tabIndex={-1}>Inscription confirmée</h2>
        <p role="status">Votre compte a été créé. Vous pouvez maintenant quitter cette page.</p>
      </section>
    );
  }

  const pending = state.status === "pending";
  const feedback = state.status === "error" || state.status === "uncertain"
    ? state.message
    : undefined;

  return (
    <section aria-labelledby="signup-form-title" className={styles.formCard}>
      <h2 id="signup-form-title" ref={headingRef} tabIndex={-1}>
        {state.step === "request" ? "Demander un code de confirmation" : "Confirmer l’inscription"}
      </h2>

      {state.step === "request" ? (
        <form aria-busy={pending} onSubmit={submit}>
          <p>Indiquez votre adresse électronique pour commencer l’inscription.</p>
          <div className={styles.field}>
            <label htmlFor="signup-email">Adresse électronique</label>
            <input
              autoComplete="email"
              id="signup-email"
              maxLength={320}
              name="email"
              onChange={(event) => setEmail(event.currentTarget.value)}
              ref={emailRef}
              required
              type="email"
              defaultValue={email}
            />
          </div>
          {feedback && (
            <p className={styles.error} ref={feedbackRef} role="alert" tabIndex={-1}>{feedback}</p>
          )}
          {pending && <p aria-live="polite">Envoi de la demande…</p>}
          <button disabled={pending || state.status === "uncertain"} type="submit">
            {pending ? "Envoi…" : "Continuer"}
          </button>
        </form>
      ) : (
        <form aria-busy={pending} onSubmit={submit}>
          <p>
            Adresse concernée : <strong>{email}</strong>. La réponse précédente ne confirme
            pas qu’un courriel a été envoyé.
          </p>
          <input autoComplete="username" hidden readOnly type="email" value={email} />
          <div className={styles.field}>
            <label htmlFor="signup-code">Code de confirmation</label>
            <input
              aria-describedby={state.status === "error" && state.field === "code" ? "signup-feedback" : undefined}
              aria-invalid={state.status === "error" && state.field === "code" ? true : undefined}
              autoComplete="one-time-code"
              id="signup-code"
              maxLength={128}
              name="code"
              ref={codeRef}
              required
            />
          </div>
          <div className={styles.field}>
            <label htmlFor="signup-display-name">Nom affiché</label>
            <input
              autoComplete="name"
              id="signup-display-name"
              maxLength={120}
              name="display_name"
              required
            />
          </div>
          <div className={styles.field}>
            <label htmlFor="signup-password">Mot de passe</label>
            <p id="signup-password-hint">
              12 caractères minimum, différent de votre nom et de votre adresse électronique.
            </p>
            <input
              aria-describedby="signup-password-hint"
              autoComplete="new-password"
              id="signup-password"
              maxLength={1024}
              minLength={12}
              name="password"
              required
              type="password"
            />
          </div>
          {feedback && (
            <p
              className={styles.error}
              id="signup-feedback"
              ref={feedbackRef}
              role="alert"
              tabIndex={-1}
            >
              {feedback}
            </p>
          )}
          {pending && <p aria-live="polite">Confirmation en cours…</p>}
          {state.status === "uncertain" ? (
            <p className={styles.error} role="note">
              Ne soumettez pas à nouveau immédiatement : le contrat ne permet pas de vérifier
              si la demande a déjà abouti.
            </p>
          ) : (
            <div className={styles.actions}>
              <button disabled={pending} type="submit">
                {pending ? "Confirmation…" : "Confirmer l’inscription"}
              </button>
              <button
                className={styles.backButton}
                disabled={pending}
                onClick={() => setState({ step: "request", status: "idle" })}
                type="button"
              >
                Modifier l’adresse
              </button>
            </div>
          )}
        </form>
      )}
    </section>
  );
}
