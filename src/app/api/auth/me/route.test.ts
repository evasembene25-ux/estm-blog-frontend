import { afterEach, describe, expect, it, vi } from "vitest";
import { GET } from "./route";
import { createMemberSession, invalidateMemberSession } from "@/features/auth/auth-session";

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("GET /api/auth/me", () => {
  it("renvoie uniquement le nom affiché sans cache partagé", async () => {
    vi.stubEnv("ESTM_BLOG_API_URL", "https://api.example.test");
    const cookie = createMemberSession("synthetic-token", true).split(";")[0];
    const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(Response.json({
      id: 9,
      email: "private@example.test",
      display_name: "Membre fixture",
      role: "member",
    }));
    vi.stubGlobal("fetch", fetchMock);

    const response = await GET(new Request("https://site.example.test/api/auth/me", {
      headers: { cookie },
    }));
    const body = await response.text();

    expect(response.status).toBe(200);
    expect(response.headers.get("cache-control")).toBe("private, no-store");
    expect(body).toBe(JSON.stringify({ member: { display_name: "Membre fixture" } }));
    expect(body).not.toContain("private@example.test");
    expect(fetchMock.mock.calls[0][1]).toMatchObject({
      headers: { authorization: "Bearer synthetic-token" },
      cache: "no-store",
    });
  });

  it("invalide le cookie local si le service central répond 401", async () => {
    vi.stubEnv("ESTM_BLOG_API_URL", "https://api.example.test");
    const cookieValue = createMemberSession("synthetic-token", false).split(";")[0];
    const sessionId = cookieValue.split("=")[1];
    const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(
      Response.json({ error: { code: "expired", message: "private detail" } }, { status: 401 }),
    );
    vi.stubGlobal("fetch", fetchMock);

    const response = await GET(new Request("http://site.example.test/api/auth/me", {
      headers: { cookie: cookieValue },
    }));

    expect(response.status).toBe(401);
    expect(response.headers.get("set-cookie")).toContain("Max-Age=0");
    expect(response.headers.get("cache-control")).toBe("private, no-store");
    expect(readSessionById(cookieValue)).toBe(false);
    invalidateMemberSession(sessionId);
  });
});

function readSessionById(cookie: string): boolean {
  const sessionId = cookie.split("=")[1];
  return globalThis.__estmMemberSessions?.has(sessionId) ?? false;
}
