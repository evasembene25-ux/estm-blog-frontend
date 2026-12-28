"use client";

import { useRef, useState, type FormEvent } from "react";

export function useContribution(
  url: string,
  read: (values: FormData) => object,
  onCreated: (id: number, form: HTMLFormElement) => void,
) {
  const sending = useRef(false);
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");
  const [locked, setLocked] = useState(false);

  // Les champs ne sont pas vidés en cas d’erreur : le texte saisi reste disponible.
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending.current || locked) return;
    const form = event.currentTarget;
    sending.current = true;
    setPending(true);
    setMessage("");
    try {
      const response = await fetch(url, {
        method: "POST",
        headers: { "content-type": "application/json", accept: "application/json" },
        body: JSON.stringify(read(new FormData(form))),
      });
      const reply = await response.json().catch(() => ({})) as {
        id?: number; message?: string; uncertain?: boolean;
      };
      if (response.status === 201 && typeof reply.id === "number") {
        onCreated(reply.id, form);
      } else {
        setLocked(reply.uncertain === true);
        setMessage(reply.message ?? "La publication n’a pas abouti.");
      }
    } catch {
      setLocked(true);
      setMessage("La réponse du site n’a pas été reçue. Actualisez pour vérifier avant de renvoyer.");
    } finally {
      sending.current = false;
      setPending(false);
    }
  }

  return { submit, pending, message, locked };
}
