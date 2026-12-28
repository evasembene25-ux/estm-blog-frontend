import { afterEach, describe, expect, it, vi } from "vitest";
import { POST } from "./route";

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

function request(body: string, url = "https://site.example.test/api/auth/login", origin = "https://site.example.test") {
  return new Request(url, {
    method: "POST",
    headers: { origin, "content-type": "application/json" },
    body,
  });
}

describe("POST /api/auth/login", () => {
  it("vérifie l’origine et le format avant tout appel distant", async () => {
    const fetchMock = vi.fn<typeof fetch>();
    vi.stubGlobal("fetch", fetchMock);
    vi.stubEnv("ESTM_BLOG_API_URL", "https://api.example.test");

    const crossOrigin = await POST(request(
      JSON.stringify({ email: "member@example.test", password: "synthetic-password" }),
      "https://site.example.test/api/auth/login",
      "https://other.example.test",
    ));
    const invalidType = await POST(new Request("https://site.example.test/api/auth/login", {
      method: "POST",
      headers: { origin: "https://site.example.test", "content-type": "text/plain" },
      body: "{}",
    }));

    expect(crossOrigin.status).toBe(403);
    expect(invalidType.status).toBe(415);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("ne renvoie pas le token et ne conserve dans le cookie que l’identifiant de session", async () => {
    vi.stubEnv("ESTM_BLOG_API_URL", "https://api.example.test");
    const fetchMock = vi.fn<typeof fetch>()
      .mockResolvedValueOnce(Response.json({ access_token: "synthetic-token", expires_in: 60 }))
      .mockResolvedValueOnce(Response.json({
        id: 9,
        email: "private@example.test",
        display_name: "Membre fixture",
        role: "member",
      }));
    vi.stubGlobal("fetch", fetchMock);

    const response = await POST(request(JSON.stringify({
      email: "member@example.test",
      password: "synthetic-password",
      role: "super_admin",
    })));
    const body = await response.text();
    const cookie = response.headers.get("set-cookie") ?? "";

    expect(response.status).toBe(200);
    expect(response.headers.get("cache-control")).toBe("private, no-store");
    expect(body).toBe(JSON.stringify({ member: { display_name: "Membre fixture" } }));
    expect(body).not.toContain("synthetic-token");
    expect(body).not.toContain("synthetic-password");
    expect(body).not.toContain("private@example.test");
    expect(cookie).toContain("HttpOnly");
    expect(cookie).toContain("Secure");
    expect(cookie).toContain("SameSite=Lax");
    expect(cookie).toContain("Path=/");
    expect(cookie).not.toContain("synthetic-token");
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(JSON.parse(String(fetchMock.mock.calls[0][1]?.body))).toEqual({
      email: "member@example.test",
      password: "synthetic-password",
    });
  });

  it("rejette les identifiants invalides localement", async () => {
    const fetchMock = vi.fn<typeof fetch>();
    vi.stubGlobal("fetch", fetchMock);
    const response = await POST(request(JSON.stringify({ email: "bad", password: "x" })));
    expect(response.status).toBe(422);
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
