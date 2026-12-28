import { afterEach, describe, expect, it, vi } from "vitest";
import {
  clearMemberSessionCookie,
  createMemberSession,
  isSessionConfigured,
  readMemberSession,
} from "./auth-session";

const request = (cookie: string) => new Request("https://site.example.test/api/auth/me", {
  headers: { cookie },
});

afterEach(() => vi.unstubAllEnvs());

describe("auth-session", () => {
  it("chiffre le jeton dans un cookie protégé et le relit", () => {
    vi.stubEnv("SESSION_SECRET", "s".repeat(40));
    const cookie = createMemberSession("synthetic-secret-token", true);
    for (const flag of ["HttpOnly", "Secure", "SameSite=Lax", "Path=/"]) expect(cookie).toContain(flag);
    expect(cookie).not.toContain("synthetic-secret-token");
    expect(readMemberSession(request(`a=b; ${cookie.split(";")[0]}`)))
      .toEqual({ accessToken: "synthetic-secret-token" });
  });

  it("refuse un cookie modifié ou chiffré avec un autre secret", () => {
    vi.stubEnv("SESSION_SECRET", "s".repeat(40));
    const pair = createMemberSession("synthetic-token", false).split(";")[0];
    const last = pair.at(-3) === "A" ? "B" : "A";
    expect(readMemberSession(request(pair.slice(0, -3) + last + pair.slice(-2)))).toBeUndefined();
    vi.stubEnv("SESSION_SECRET", "t".repeat(40));
    expect(readMemberSession(request(pair))).toBeUndefined();
  });

  it("exige un secret en production", () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("SESSION_SECRET", "");
    expect(isSessionConfigured()).toBe(false);
  });

  it("efface le cookie avec les mêmes protections", () => {
    const cookie = clearMemberSessionCookie(true);
    for (const flag of ["HttpOnly", "Secure", "Max-Age=0"]) expect(cookie).toContain(flag);
  });
});
