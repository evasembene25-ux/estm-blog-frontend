import type { Category, Comment, Topic, TopicPage } from "@/domain/blog";

export const TOPICS_PER_PAGE = 20;
const API_LIMIT = TOPICS_PER_PAGE + 1;
const API_PATH = "/api/v1";

export class PublicApiError extends Error {
  constructor(
    message = "Le service public est momentanément indisponible.",
    readonly status?: number,
  ) {
    super(message);
    this.name = "PublicApiError";
  }
}

type JsonRecord = Record<string, unknown>;

function isRecord(value: unknown): value is JsonRecord {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function requiredString(record: JsonRecord, key: string): string {
  const value = record[key];
  if (typeof value !== "string" || value.trim() === "") {
    throw new PublicApiError("La réponse du service public est invalide.");
  }
  return value;
}

function publicId(value: unknown): string {
  if (
    (typeof value !== "string" && typeof value !== "number") ||
    String(value).trim() === ""
  ) {
    throw new PublicApiError("La réponse du service public est invalide.");
  }
  return String(value);
}

function adaptCategory(value: unknown): Category {
  if (!isRecord(value)) throw new PublicApiError("La réponse du service public est invalide.");
  const color = requiredString(value, "color_hex");
  if (!/^#[\da-fA-F]{6}$/.test(color)) {
    throw new PublicApiError("La réponse du service public est invalide.");
  }
  return {
    id: publicId(value.id),
    name: requiredString(value, "name"),
    color,
  };
}

function adaptAuthor(value: unknown) {
  if (!isRecord(value)) throw new PublicApiError("La réponse du service public est invalide.");
  const displayName = typeof value.display_name === "string" && value.display_name.trim()
    ? value.display_name
    : requiredString(value, "username");
  return { id: publicId(value.id), displayName };
}

function adaptTopic(value: unknown): Topic {
  if (!isRecord(value)) throw new PublicApiError("La réponse du service public est invalide.");
  const date = typeof value.published_at === "string"
    ? value.published_at
    : typeof value.created_at === "string"
      ? value.created_at
      : undefined;
  return {
    id: publicId(value.id),
    title: requiredString(value, "title"),
    body: requiredString(value, "body"),
    category: adaptCategory(value.category),
    author: adaptAuthor(value.author),
    ...(date ? { publishedAt: date } : {}),
  };
}

function adaptComment(value: unknown): Comment {
  if (!isRecord(value)) throw new PublicApiError("La réponse du service public est invalide.");
  const parentId = value.parent_id;
  if (parentId !== null && parentId !== undefined &&
      typeof parentId !== "number" && typeof parentId !== "string") {
    throw new PublicApiError("La réponse du service public est invalide.");
  }
  const publishedAt = typeof value.published_at === "string"
    ? value.published_at
    : typeof value.created_at === "string"
      ? value.created_at
      : undefined;
  return {
    id: publicId(value.id),
    topicId: publicId(value.topic_id),
    author: adaptAuthor(value.author),
    body: requiredString(value, "body"),
    parentId: parentId == null ? null : String(parentId),
    ...(publishedAt ? { publishedAt } : {}),
  };
}

export type TopicRepository = {
  listCategories(): Promise<Category[]>;
  listTopics(offset: number): Promise<TopicPage>;
  listRecent(): Promise<Topic[]>;
  findById(id: number): Promise<Topic | undefined>;
  listComments(topicId: number): Promise<Comment[]>;
};

export function createPublicTopicRepository(
  apiUrl: string | undefined,
  fetcher: typeof fetch = fetch,
): TopicRepository {
  async function getJson(path: string, searchParams?: URLSearchParams): Promise<unknown> {
    if (!apiUrl?.trim()) throw new PublicApiError();
    let base: URL;
    try {
      base = new URL(apiUrl);
    } catch {
      throw new PublicApiError();
    }
    if (!["http:", "https:"].includes(base.protocol) || base.username || base.password) {
      throw new PublicApiError();
    }
    base.pathname = `${base.pathname.replace(/\/+$/, "")}${API_PATH}${path}`;
    base.search = "";
    if (searchParams) base.search = searchParams.toString();
    base.hash = "";

    let response: Response;
    try {
      response = await fetcher(base, { method: "GET", cache: "no-store" });
    } catch {
      throw new PublicApiError();
    }
    if (!response.ok) {
      throw new PublicApiError(
        response.status === 404
          ? "Le contenu demandé est introuvable."
          : "Le service public est momentanément indisponible.",
        response.status,
      );
    }
    try {
      return await response.json() as unknown;
    } catch {
      throw new PublicApiError("La réponse du service public est invalide.", response.status);
    }
  }

  return {
    async listCategories() {
      const payload = await getJson("/categories");
      if (!Array.isArray(payload)) {
        throw new PublicApiError("La réponse du service public est invalide.");
      }
      return payload.map(adaptCategory);
    },
    async listTopics(offset) {
      if (!Number.isSafeInteger(offset) || offset < 0) {
        throw new PublicApiError("La page demandée est invalide.");
      }
      const payload = await getJson("/topics", new URLSearchParams({
        offset: String(offset),
        limit: String(API_LIMIT),
      }));
      if (!isRecord(payload) || !Array.isArray(payload.items)) {
        throw new PublicApiError("La réponse du service public est invalide.");
      }
      const received = payload.items.map(adaptTopic);
      return {
        items: received.slice(0, TOPICS_PER_PAGE),
        offset,
        hasNext: received.length > TOPICS_PER_PAGE,
        hasPrevious: offset > 0,
      };
    },
    async listRecent() {
      const payload = await getJson("/topics", new URLSearchParams({ offset: "0", limit: "100" }));
      if (!isRecord(payload) || !Array.isArray(payload.items)) {
        throw new PublicApiError("La réponse du service public est invalide.");
      }
      return payload.items.map(adaptTopic);
    },
    async findById(id) {
      if (!Number.isSafeInteger(id) || id < 1) return undefined;
      try {
        return adaptTopic(await getJson(`/topics/${id}`));
      } catch (error) {
        if (error instanceof PublicApiError && error.status === 404) return undefined;
        throw error;
      }
    },
    async listComments(topicId) {
      const payload = await getJson(`/topics/${topicId}/comments`);
      if (!Array.isArray(payload)) {
        throw new PublicApiError("La réponse du service public est invalide.");
      }
      return payload.map(adaptComment);
    },
  };
}

export const publicTopicRepository = createPublicTopicRepository(
  process.env.ESTM_BLOG_API_URL,
);
