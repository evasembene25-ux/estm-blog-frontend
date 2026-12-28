import { login, parseLoginRequest } from "@/features/auth/auth-service";
import { createMemberSession, isSecureRequest } from "@/features/auth/auth-session";

function json(body: object, status: number, cookie?: string) {
  const headers = new Headers({
    "cache-control": "private, no-store",
    "content-type": "application/json",
  });
  if (cookie) headers.set("set-cookie", cookie);
  return new Response(JSON.stringify(body), { status, headers });
}

function hasSameOrigin(request: Request): boolean {
  try {
    const origin = request.headers.get("origin");
    if (!origin) return false;

    const requestUrl = new URL(request.url);
    const suppliedOrigin = new URL(origin);
    if (
      origin !== suppliedOrigin.origin
      || !["http:", "https:"].includes(suppliedOrigin.protocol)
    ) {
      return false;
    }
    if (suppliedOrigin.origin === requestUrl.origin) return true;

    const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
    const protocol = request.headers.get("x-forwarded-proto")?.split(",")[0].trim()
      ?? requestUrl.protocol.slice(0, -1);
    return Boolean(host && suppliedOrigin.origin === `${protocol}://${host}`);
  } catch {
    return false;
  }
}

export async function POST(request: Request) {
  if (!hasSameOrigin(request)) {
    return json({ message: "La requête ne peut pas être vérifiée." }, 403);
  }

  if (request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/json") {
    return json({ message: "Le format du formulaire n’est pas accepté." }, 415);
  }

  let body: unknown;
  try {
    body = await request.json() as unknown;
  } catch {
    return json({ message: "Le formulaire reçu n’est pas valide." }, 400);
  }

  const credentials = parseLoginRequest(body);
  if (!credentials) {
    return json({ message: "Vérifiez l’adresse électronique et le mot de passe." }, 422);
  }

  const result = await login(credentials);
  if (!result.ok) return json({ message: result.message }, result.status);

  const cookie = createMemberSession(result.accessToken, isSecureRequest(request));
  return json({ member: { display_name: result.member.display_name } }, 200, cookie);
}
