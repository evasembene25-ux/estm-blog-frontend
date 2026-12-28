import { describe, expect, it, vi } from "vitest";
import { login, logout, me, parseLoginRequest, sanitizeReturnTo } from "./auth-service";

const api = "https://api.example.test";
const profile = {
  id: 7,
  email: "member@example.test",
  display_name: "Membre de test",
  role: "member",
};

describe("auth-service", () => {
  it("parse uniquement l’email et le mot de passe conformes au contrat", () => {
    expect(parseLoginRequest({
      email: " member@example.test ",
      password: "p",
      role: "super_admin",
    })).toEqual({ email: "member@example.test", password: "p" });
    expect(parseLoginRequest({ email: "invalid", password: "p" })).toBeUndefined();
    expect(parseLoginRequest({ email: "member@example.test", password: "" })).toBeUndefined();
    expect(parseLoginRequest({ email: "member@example.test", password: "x".repeat(1025) })).toBeUndefined();
  });

  it("obtient le token puis vérifie le membre sans exposer de détails d’erreur API", async () => {
    const fetcher = vi.fn<typeof fetch>()
      .mockResolvedValueOnce(Response.json({ access_token: "fixture-token", expires_in: 60 }))
      .mockResolvedValueOnce(Response.json(profile));

    const result = await login(
      { email: "member@example.test", password: "synthetic-password" },
      api,
      fetcher,
    );

    expect(result).toEqual({ ok: true, accessToken: "fixture-token", member: profile });
    expect(fetcher).toHaveBeenCalledTimes(2);
    expect(fetcher.mock.calls[0][0]).toEqual(new URL("/api/v1/auth/login", api));
    expect(fetcher.mock.calls[0][1]).toMatchObject({
      method: "POST",
      cache: "no-store",
      body: JSON.stringify({ email: "member@example.test", password: "synthetic-password" }),
    });
    expect(fetcher.mock.calls[1][1]).toMatchObject({
      method: "GET",
      cache: "no-store",
      headers: { authorization: "Bearer fixture-token" },
    });

    const failed = await login(
      { email: "member@example.test", password: "synthetic-password" },
      api,
      vi.fn<typeof fetch>().mockResolvedValue(
        Response.json({ error: { code: "private_code", message: "do not leak" } }, { status: 401 }),
      ),
    );
    expect(failed).toEqual({
      ok: false,
      status: 401,
      message: "L’adresse électronique ou le mot de passe est invalide.",
    });
    expect(JSON.stringify(failed)).not.toContain("do not leak");
  });

  it("ne transmet que le Bearer pour me et logout, et confirme logout seulement sur 204", async () => {
    const fetcher = vi.fn<typeof fetch>()
      .mockResolvedValueOnce(Response.json(profile))
      .mockResolvedValueOnce(new Response(null, { status: 204 }))
      .mockResolvedValueOnce(new Response(null, { status: 401 }));

    expect(await me("fixture-token", api, fetcher)).toEqual({ ok: true, member: profile });
    expect(await logout("fixture-token", api, fetcher)).toEqual({
      ok: true,
      remotelyConfirmed: true,
    });
    expect(await logout("fixture-token", api, fetcher)).toEqual({
      ok: false,
      status: 401,
      remotelyConfirmed: false,
    });
    expect(fetcher.mock.calls[0][1]?.headers).toEqual({
      accept: "application/json",
      authorization: "Bearer fixture-token",
    });
    expect(fetcher.mock.calls[1][1]?.headers).toEqual({
      accept: "application/json",
      authorization: "Bearer fixture-token",
    });
  });

  it("n’accepte que des destinations internes", () => {
    expect(sanitizeReturnTo("/topics/12?tab=comments#reply")).toBe("/topics/12?tab=comments#reply");
    expect(sanitizeReturnTo("https://elsewhere.example/path")).toBe("/");
    expect(sanitizeReturnTo("//elsewhere.example/path")).toBe("/");
    expect(sanitizeReturnTo("/\\elsewhere.example/path")).toBe("/");
    expect(sanitizeReturnTo(["/topics/12"])).toBe("/");
    expect(sanitizeReturnTo("/..//elsewhere.example")).toBe("/");
    expect(sanitizeReturnTo("/%2e%2e//elsewhere.example")).toBe("/");
  });
});
