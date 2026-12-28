import { describe, expect, it, vi } from "vitest";
import { createComment, createTopic, parseNewComment, parseNewTopic } from "./contribution-service";

const topic = { title: "Titre de test", body: "Un message assez long.", category_id: 1 };

describe("contribution-service", () => {
  it("applique les limites du contrat et ignore les champs en trop", () => {
    expect(parseNewTopic({ ...topic, author_id: 9 })).toEqual(topic);
    expect(parseNewTopic({ ...topic, title: "abc" })).toBeUndefined();
    expect(parseNewTopic({ ...topic, body: "court" })).toBeUndefined();
    expect(parseNewTopic({ ...topic, category_id: 0 })).toBeUndefined();
    expect(parseNewComment({ body: " ok ", parent_id: 3 })).toEqual({ body: "ok", parent_id: 3 });
    expect(parseNewComment({ body: "  " })).toBeUndefined();
    expect(parseNewComment({ body: "x".repeat(5001) })).toBeUndefined();
  });

  it("publie avec la seule session du membre", async () => {
    const fetcher = vi.fn<typeof fetch>().mockResolvedValue(Response.json({ id: 12 }, { status: 201 }));
    expect(await createTopic(topic, "jeton-de-test", "https://api.example.test", fetcher))
      .toEqual({ ok: true, id: 12 });
    expect(String(fetcher.mock.calls[0][0])).toBe("https://api.example.test/api/v1/topics");
    expect(fetcher.mock.calls[0][1]?.headers).toMatchObject({ authorization: "Bearer jeton-de-test" });
  });

  it("distingue un refus d’un résultat incertain", async () => {
    const refused = vi.fn<typeof fetch>().mockResolvedValue(new Response(null, { status: 429 }));
    const broken = vi.fn<typeof fetch>().mockRejectedValue(new Error("panne"));
    expect(await createComment(4, { body: "ok" }, "t", "https://api.example.test", refused))
      .toMatchObject({ ok: false, status: 429 });
    expect(await createComment(4, { body: "ok" }, "t", "https://api.example.test", broken))
      .toMatchObject({ ok: false, uncertain: true });
  });
});
