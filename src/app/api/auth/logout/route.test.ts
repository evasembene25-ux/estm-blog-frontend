import { afterEach, describe, expect, it, vi } from "vitest";
import { POST } from "./route";
import { createMemberSession, readMemberSession } from "@/features/auth/auth-session";

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

function request(origin = "https://site.example.test") {
  const cookie = createMemberSession("synthetic-token", true).split(";")[0];
  return new Request("https://site.example.test/api/auth/logout", {
    method: "POST",
    headers: { origin, cookie },
  });
}

describe("POST /api/auth/logout", () => {
  it("vérifie l’origine, efface localement et distingue une confirmation distante", async () => {
    vi.stubEnv("ESTM_BLOG_API_URL", "https://api.example.test");
    const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(new Response(null, { status: 204 }));
    vi.stubGlobal("fetch", fetchMock);
    const response = await POST(request());
    const body = await response.text();

    expect(response.status).toBe(200);
    expect(body).toContain("auprès du service");
    expect(response.headers.get("cache-control")).toBe("private, no-store");
    expect(response.headers.get("set-cookie")).toContain("Max-Age=0");
    expect(fetchMock.mock.calls[0][1]).toMatchObject({
      method: "POST",
      headers: { authorization: "Bearer synthetic-token" },
      cache: "no-store",
    });
  });

  it("rejette une origine différente sans appeler l’API", async () => {
    const fetchMock = vi.fn<typeof fetch>();
    vi.stubGlobal("fetch", fetchMock);
    const response = await POST(request("https://other.example.test"));
    expect(response.status).toBe(403);
    expect(response.headers.get("cache-control")).toBe("private, no-store");
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("n’annonce pas une révocation distante quand le service est indisponible", async () => {
    vi.stubEnv("ESTM_BLOG_API_URL", "https://api.example.test");
    vi.stubGlobal("fetch", vi.fn<typeof fetch>().mockRejectedValue(new Error("synthetic outage")));
    const response = await POST(request());
    expect(response.status).toBe(200);
    expect(await response.text()).toContain("n’a pas pu être confirmée");
    expect(response.headers.get("set-cookie")).toContain("Max-Age=0");
  });

  it("traite un 401 distant comme session invalide et ferme quand même la session locale", async () => {
    vi.stubEnv("ESTM_BLOG_API_URL", "https://api.example.test");
    vi.stubGlobal("fetch", vi.fn<typeof fetch>().mockResolvedValue(
      Response.json({ error: { code: "unauthorized", message: "private detail" } }, { status: 401 }),
    ));
    const cookie = createMemberSession("synthetic-token", true).split(";")[0];
    const response = await POST(new Request("https://site.example.test/api/auth/logout", {
      method: "POST",
      headers: { origin: "https://site.example.test", cookie },
    }));

    expect(response.status).toBe(200);
    expect(await response.text()).toContain("absente ou invalide");
    expect(response.headers.get("set-cookie")).toContain("Max-Age=0");
    expect(readMemberSession(new Request("https://site.example.test/api/auth/me", {
      headers: { cookie },
    }))).toBeUndefined();
  });
});
