import { describe, expect, it } from "vitest";
import {
  clearMemberSessionCookie,
  createMemberSession,
  invalidateMemberSession,
  readMemberSession,
} from "./auth-session";

describe("auth-session", () => {
  it("stocke le token côté serveur et ne place qu’un identifiant opaque dans le cookie", () => {
    const cookie = createMemberSession("synthetic-secret-token", true);
    const sessionId = cookie.match(/^estm_member_session=([^;]+)/)?.[1];
    expect(sessionId).toBeTruthy();
    if (!sessionId) throw new Error("Missing generated test session id.");
    expect(cookie).toContain("HttpOnly");
    expect(cookie).toContain("Secure");
    expect(cookie).toContain("SameSite=Lax");
    expect(cookie).toContain("Path=/");
    expect(cookie).not.toContain("synthetic-secret-token");

    const request = new Request("https://site.example.test/api/auth/me", {
      headers: { cookie: `other=value; ${cookie.split(";")[0]}` },
    });
    expect(readMemberSession(request)).toEqual({
      id: sessionId,
      accessToken: "synthetic-secret-token",
    });
    invalidateMemberSession(sessionId);
    expect(readMemberSession(request)).toBeUndefined();
  });

  it("n’ajoute pas Secure pour une URL HTTP", () => {
    const cookie = createMemberSession("synthetic-token", false);
    const sessionId = cookie.match(/^estm_member_session=([^;]+)/)?.[1];
    expect(cookie).not.toContain("Secure");
    if (sessionId) invalidateMemberSession(sessionId);
  });

  it("efface le cookie avec les mêmes attributs de sécurité", () => {
    const cookie = clearMemberSessionCookie(true);
    expect(cookie).toContain("HttpOnly");
    expect(cookie).toContain("Secure");
    expect(cookie).toContain("SameSite=Lax");
    expect(cookie).toContain("Path=/");
    expect(cookie).toContain("Max-Age=0");
  });
});
