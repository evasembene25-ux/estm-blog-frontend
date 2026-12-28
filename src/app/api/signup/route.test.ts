import { afterEach, describe, expect, it, vi } from "vitest";
import { POST } from "./route";

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

function signupRequest(
  body: string,
  origin = "http://localhost",
  contentType = "application/json",
) {
  return new Request("http://localhost/api/signup", {
    method: "POST",
    headers: { origin, "content-type": contentType },
    body,
  });
}

describe("POST /api/signup", () => {
  it("rejette les origines intersites et les types de contenu non JSON", async () => {
    const fetchMock = vi.fn<typeof fetch>();
    vi.stubGlobal("fetch", fetchMock);

    const crossOrigin = await POST(signupRequest(
      JSON.stringify({ step: "request", email: "student@example.test" }),
      "https://other.example",
    ));
    const wrongContentType = await POST(signupRequest(
      JSON.stringify({ step: "request", email: "student@example.test" }),
      "http://localhost",
      "text/plain",
    ));

    expect(crossOrigin.status).toBe(403);
    expect(wrongContentType.status).toBe(415);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("valide au serveur et ne transmet que l’action approuvée au service central", async () => {
    vi.stubEnv("ESTM_BLOG_API_URL", "https://api.example.test");
    const fetchMock = vi.fn<typeof fetch>()
      .mockResolvedValueOnce(new Response(null, { status: 201 }))
      .mockResolvedValueOnce(new Response(null, { status: 202 }));
    vi.stubGlobal("fetch", fetchMock);

    const confirmation = await POST(signupRequest(JSON.stringify({
      step: "confirm",
      email: "student@example.test",
      code: "123456",
      display_name: "Membre",
      password: "passphrase-de-test",
      role: "super_admin",
    })));
    const request = await POST(signupRequest(JSON.stringify({
      step: "request",
      email: "student@example.test",
      role: "super_admin",
    })));
    const confirmBody = JSON.parse(String(fetchMock.mock.calls[0][1]?.body));
    const requestBody = JSON.parse(String(fetchMock.mock.calls[1][1]?.body));

    expect(confirmation.status).toBe(201);
    expect(request.status).toBe(202);
    expect(confirmBody).toEqual({
      email: "student@example.test",
      code: "123456",
      display_name: "Membre",
      password: "passphrase-de-test",
    });
    expect(requestBody).toEqual({ email: "student@example.test" });
    expect(JSON.stringify([confirmBody, requestBody])).not.toContain("role");
    expect(request.headers.get("cache-control")).toBe("no-store");
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("renvoie 422 sans appeler le service si les champs sont invalides", async () => {
    const fetchMock = vi.fn<typeof fetch>();
    vi.stubGlobal("fetch", fetchMock);

    const response = await POST(signupRequest(JSON.stringify({
      step: "request",
      email: "invalid",
    })));

    expect(response.status).toBe(422);
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
