import { describe, expect, it, vi } from "vitest";
import {
  forwardSignupAction,
  parseSignupAction,
  type SignupAction,
} from "./signup-service";

const requestAction: SignupAction = {
  step: "request",
  email: "student@example.test",
};

const confirmationAction: SignupAction = {
  step: "confirm",
  email: "student@example.test",
  code: "123456",
  display_name: "Membre ESTM",
  password: "example password",
};

describe("parseSignupAction", () => {
  it("valide les champs de confirmation et ne reprend jamais le rôle fourni par le client", () => {
    expect(parseSignupAction({
      ...confirmationAction,
      role: "super_admin",
    })).toEqual(confirmationAction);
  });

  it.each([
    [{ step: "request", email: "not-an-email" }],
    [{ step: "request", email: `a${"x".repeat(320)}@example.test` }],
    [{ ...confirmationAction, code: "" }],
    [{ ...confirmationAction, code: "c".repeat(129) }],
    [{ ...confirmationAction, display_name: " " }],
    [{ ...confirmationAction, display_name: "n".repeat(121) }],
    [{ ...confirmationAction, password: "" }],
    [{ ...confirmationAction, password: "a".repeat(11) }],
    [{ ...confirmationAction, display_name: "Membre de l’ESTM", password: "membre de l’estm" }],
    [{ ...confirmationAction, password: "STUDENT@example.test" }],
    [{ ...confirmationAction, password: "p".repeat(1025) }],
  ])("rejette les données invalides selon le contrat", (payload) => {
    expect(parseSignupAction(payload)).toBeUndefined();
  });
});

describe("forwardSignupAction", () => {
  it("transmet la demande au endpoint attendu et ne confond pas 202 avec une création", async () => {
    const fetcher = vi.fn<typeof fetch>().mockResolvedValue(new Response(null, { status: 202 }));

    const result = await forwardSignupAction(requestAction, "https://api.example.test", fetcher);

    expect(result.status).toBe(202);
    expect(result.message).toContain("ne confirme pas l’envoi d’un courriel");
    const [url, options] = fetcher.mock.calls[0];
    expect(String(url)).toBe("https://api.example.test/api/v1/auth/signup");
    expect(JSON.parse(String(options?.body))).toEqual({ email: requestAction.email });
    expect(options?.headers).toEqual({ accept: "application/json", "content-type": "application/json" });
  });

  it("ne transmet que les quatre champs contractuels et annonce la création seulement en 201", async () => {
    const fetcher = vi.fn<typeof fetch>().mockResolvedValue(new Response(null, { status: 201 }));

    const result = await forwardSignupAction(
      confirmationAction,
      "https://api.example.test",
      fetcher,
    );

    expect(result).toEqual({ status: 201, message: "Votre compte a été créé." });
    expect(String(fetcher.mock.calls[0][0])).toBe(
      "https://api.example.test/api/v1/auth/signup/confirm",
    );
    expect(JSON.parse(String(fetcher.mock.calls[0][1]?.body))).toEqual({
      email: confirmationAction.email,
      code: confirmationAction.code,
      display_name: confirmationAction.display_name,
      password: confirmationAction.password,
    });
    expect(JSON.stringify(fetcher.mock.calls[0][1]?.body)).not.toContain("role");
  });

  it.each([
    [400, "invalide ou expiré"],
    [409, "conflit"],
    [422, "informations ne sont pas valides"],
    [429, "Trop de demandes"],
    [502, "temporairement indisponible"],
    [503, "temporairement indisponible"],
  ])("traduit HTTP %s sans relayer le corps du service", async (status, expected) => {
    const fetcher = vi.fn<typeof fetch>()
      .mockResolvedValue(new Response("internal response detail", { status }));

    const result = await forwardSignupAction(
      confirmationAction,
      "https://api.example.test",
      fetcher,
    );

    expect(result.status).toBe(status);
    expect(result.message).toContain(expected);
    expect(result.message).not.toContain("internal response detail");
  });

  it("signale une panne réseau et une configuration absente sans succès fictif", async () => {
    const fetcher = vi.fn<typeof fetch>().mockRejectedValue(new Error("network detail"));

    await expect(forwardSignupAction(confirmationAction, "https://api.example.test", fetcher))
      .resolves.toMatchObject({ status: 503, uncertain: true });
    await expect(forwardSignupAction(requestAction, undefined, fetcher))
      .resolves.toMatchObject({ status: 503 });
    expect(fetcher).toHaveBeenCalledTimes(1);
  });
});
