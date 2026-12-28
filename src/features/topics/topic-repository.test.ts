import { afterEach, describe, expect, it, vi } from "vitest";
import { createPublicTopicRepository, PublicApiError } from "./topic-repository";

const categoryDto = {
  id: 8,
  code: "actualites",
  name: "Actualités ESTM",
  color_hex: "#123456",
  sort_order: 1,
};
const topicDto = {
  id: 42,
  title: "Sujet fixture",
  body: "Contenu public de test",
  category: categoryDto,
  author: { id: 7, username: "fixture-user", display_name: "Auteur fixture" },
  created_at: "2026-12-01T10:00:00Z",
  updated_at: "2026-12-02T10:00:00Z",
  email: "private@example.invalid",
};
const response = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });

afterEach(() => vi.restoreAllMocks());

describe("publicTopicRepository", () => {
  it("requests only public GET endpoints with no-store and adapts category DTOs", async () => {
    const fetcher = vi.fn<typeof fetch>().mockResolvedValue(response([categoryDto]));
    const repository = createPublicTopicRepository("https://public-api.invalid/", fetcher);

    await expect(repository.listCategories()).resolves.toEqual([
      { id: "8", name: "Actualités ESTM", color: "#123456" },
    ]);
    expect(fetcher).toHaveBeenCalledWith(
      new URL("https://public-api.invalid/api/v1/categories"),
      { method: "GET", cache: "no-store" },
    );
  });

  it("requests 20 visible topics plus one page sentinel and maps only public DTO fields", async () => {
    const fetcher = vi.fn<typeof fetch>().mockResolvedValue(response({
      items: Array.from({ length: 21 }, (_, index) => ({ ...topicDto, id: index + 1 })),
      offset: 0,
      limit: 21,
    }));
    const repository = createPublicTopicRepository("https://public-api.invalid", fetcher);

    const result = await repository.listTopics(0);
    expect(fetcher.mock.calls[0][0]).toEqual(
      new URL("https://public-api.invalid/api/v1/topics?offset=0&limit=21"),
    );
    expect(result.items).toHaveLength(20);
    expect(result.hasNext).toBe(true);
    expect(result.hasPrevious).toBe(false);
    expect(result.items[0]).toEqual({
      id: "1",
      title: "Sujet fixture",
      body: "Contenu public de test",
      category: { id: "8", name: "Actualités ESTM", color: "#123456" },
      author: { id: "7", displayName: "Auteur fixture" },
      publishedAt: "2026-12-01T10:00:00Z",
    });
    expect(result.items[0]).not.toHaveProperty("slug");
    expect(result.items[0]).not.toHaveProperty("email");
  });

  it("keeps an empty API page empty and uses the next offset without inventing a total", async () => {
    const fetcher = vi.fn<typeof fetch>().mockResolvedValue(response({
      items: [],
      offset: 40,
      limit: 21,
    }));
    const repository = createPublicTopicRepository("https://public-api.invalid", fetcher);
    const result = await repository.listTopics(40);

    expect(result).toEqual({ items: [], offset: 40, hasNext: false, hasPrevious: true });
    expect(fetcher.mock.calls[0][0]).toEqual(
      new URL("https://public-api.invalid/api/v1/topics?offset=40&limit=21"),
    );
  });

  it("constrains invalid offsets, handles numeric detail 404 and maps public comments", async () => {
    const fetcher = vi.fn<typeof fetch>()
      .mockResolvedValueOnce(response(topicDto))
      .mockResolvedValueOnce(response([], 404))
      .mockResolvedValueOnce(response([{
        id: 3,
        topic_id: 42,
        parent_id: null,
        body: "Commentaire fixture",
        author: { id: 9, username: "commenter", display_name: "Membre fixture" },
        created_at: "2026-12-03T10:00:00Z",
        email: "private@example.invalid",
      }]));
    const repository = createPublicTopicRepository("https://public-api.invalid", fetcher);

    await expect(repository.findById(42)).resolves.toMatchObject({ id: "42" });
    await expect(repository.findById(999)).resolves.toBeUndefined();
    await expect(repository.listComments(42)).resolves.toEqual([{
      id: "3",
      topicId: "42",
      parentId: null,
      body: "Commentaire fixture",
      author: { id: "9", displayName: "Membre fixture" },
      publishedAt: "2026-12-03T10:00:00Z",
    }]);
    await expect(repository.listTopics(-1)).rejects.toBeInstanceOf(PublicApiError);
  });

  it("surfaces sanitized errors for missing configuration, HTTP, network, and invalid DTOs", async () => {
    const missing = createPublicTopicRepository(undefined, vi.fn<typeof fetch>());
    await expect(missing.listCategories()).rejects.toThrow("service public");

    const httpFailure = createPublicTopicRepository(
      "https://public-api.invalid",
      vi.fn<typeof fetch>().mockResolvedValue(response({ detail: "private detail" }, 503)),
    );
    await expect(httpFailure.listCategories()).rejects.toThrow("service public");
    await expect(httpFailure.listCategories()).rejects.not.toThrow("private detail");

    const networkFailure = createPublicTopicRepository(
      "https://public-api.invalid",
      vi.fn<typeof fetch>().mockRejectedValue(new Error("network internals")),
    );
    await expect(networkFailure.listCategories()).rejects.toThrow("service public");

    const invalidDto = createPublicTopicRepository(
      "https://public-api.invalid",
      vi.fn<typeof fetch>().mockResolvedValue(response([{ id: 1, name: "Missing color" }])),
    );
    await expect(invalidDto.listCategories()).rejects.toThrow("réponse");
  });
});
