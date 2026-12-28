// Limites reprises des schémas TopicCreate et CommentCreate d’OpenAPI 0.5.1.
export type NewTopic = { title: string; body: string; category_id: number };
export type NewComment = { body: string; parent_id?: number };

export type ContributionResult =
  | { ok: true; id: number }
  | { ok: false; status: number; message: string; uncertain?: boolean };

function record(value: unknown): Record<string, unknown> | undefined {
  return typeof value === "object" && value !== null && !Array.isArray(value)
    ? value as Record<string, unknown>
    : undefined;
}

function text(value: unknown, minimum: number, maximum: number): string | undefined {
  if (typeof value !== "string") return undefined;
  const trimmed = value.trim();
  return trimmed.length >= minimum && trimmed.length <= maximum ? trimmed : undefined;
}

function positiveInteger(value: unknown): value is number {
  return Number.isSafeInteger(value) && (value as number) > 0;
}

export function parseNewTopic(value: unknown): NewTopic | undefined {
  const input = record(value);
  const title = text(input?.title, 4, 180);
  const body = text(input?.body, 10, 20000);
  const categoryId = input?.category_id;
  if (!title || !body || !positiveInteger(categoryId)) return undefined;
  return { title, body, category_id: categoryId };
}

export function parseNewComment(value: unknown): NewComment | undefined {
  const input = record(value);
  const body = text(input?.body, 1, 5000);
  if (!input || !body) return undefined;
  if (input.parent_id === undefined || input.parent_id === null) return { body };
  return positiveInteger(input.parent_id) ? { body, parent_id: input.parent_id } : undefined;
}

const refusals: Record<number, string> = {
  401: "Votre session a expiré. Reconnectez-vous ; copiez d’abord votre texte.",
  403: "Votre compte n’est pas autorisé à publier.",
  404: "Cette discussion est introuvable.",
  422: "Certaines informations ne sont pas valides. Vérifiez les champs.",
  429: "Trop de demandes. Attendez avant de réessayer.",
};

const uncertain: ContributionResult = {
  ok: false,
  status: 502,
  uncertain: true,
  message: "Le résultat est incertain. Vérifiez la liste avant de renvoyer, pour éviter un doublon.",
};

// Seule la session du membre est transmise : jamais la clé technique ESTM_BLOG_API_KEY.
async function publish(
  path: string,
  payload: NewTopic | NewComment,
  accessToken: string,
  apiBaseUrl: string | undefined,
  fetcher: typeof fetch,
): Promise<ContributionResult> {
  let url: URL;
  try {
    url = new URL(path, apiBaseUrl);
  } catch {
    return { ok: false, status: 503, message: "Le service est indisponible. Rien n’a été envoyé." };
  }
  try {
    const response = await fetcher(url, {
      method: "POST",
      headers: {
        accept: "application/json",
        "content-type": "application/json",
        authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify(payload),
      cache: "no-store",
    });
    if (response.status === 201) {
      const created = record(await response.json());
      return positiveInteger(created?.id) ? { ok: true, id: created.id } : uncertain;
    }
    const message = refusals[response.status];
    return message ? { ok: false, status: response.status, message } : uncertain;
  } catch {
    return uncertain;
  }
}

export function createTopic(
  topic: NewTopic,
  accessToken: string,
  apiBaseUrl = process.env.ESTM_BLOG_API_URL,
  fetcher: typeof fetch = fetch,
) {
  return publish("/api/v1/topics", topic, accessToken, apiBaseUrl, fetcher);
}

export function createComment(
  topicId: number,
  comment: NewComment,
  accessToken: string,
  apiBaseUrl = process.env.ESTM_BLOG_API_URL,
  fetcher: typeof fetch = fetch,
) {
  return publish(`/api/v1/topics/${topicId}/comments`, comment, accessToken, apiBaseUrl, fetcher);
}
