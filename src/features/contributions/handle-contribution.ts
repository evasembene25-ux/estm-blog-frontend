import {
  clearMemberSessionCookie,
  invalidateMemberSession,
  isSecureRequest,
  readMemberSession,
} from "@/features/auth/auth-session";
import { hasSameOrigin } from "@/features/auth/same-origin";
import type { ContributionResult } from "./contribution-service";

function json(body: object, status: number, cookie?: string) {
  const headers = new Headers({ "cache-control": "private, no-store" });
  if (cookie) headers.set("set-cookie", cookie);
  return Response.json(body, { status, headers });
}

export async function handleContribution<T>(
  request: Request,
  parse: (value: unknown) => T | undefined,
  send: (input: T, accessToken: string) => Promise<ContributionResult>,
): Promise<Response> {
  if (!hasSameOrigin(request)) return json({ message: "La requête ne peut pas être vérifiée." }, 403);
  if (request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/json") {
    return json({ message: "Le format du formulaire n’est pas accepté." }, 415);
  }
  const session = readMemberSession(request);
  if (!session) return json({ message: "Connectez-vous pour publier." }, 401);

  let body: unknown;
  try {
    body = await request.json() as unknown;
  } catch {
    return json({ message: "Le formulaire reçu n’est pas valide." }, 400);
  }
  const input = parse(body);
  if (!input) return json({ message: "Vérifiez la longueur des champs et la catégorie." }, 422);

  const result = await send(input, session.accessToken);
  if (result.ok) return json({ id: result.id }, 201);
  if (result.status === 401) {
    invalidateMemberSession(session.id);
    return json({ message: result.message }, 401, clearMemberSessionCookie(isSecureRequest(request)));
  }
  return json({ message: result.message, uncertain: result.uncertain ?? false }, result.status);
}
