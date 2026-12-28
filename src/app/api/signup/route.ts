import { forwardSignupAction, parseSignupAction } from "@/features/signup/signup-service";

function json(body: object, status: number) {
  return Response.json(body, {
    status,
    headers: { "cache-control": "no-store" },
  });
}

export async function POST(request: Request) {
  const contentType = request.headers.get("content-type")?.split(";")[0].trim().toLowerCase();
  if (contentType !== "application/json") {
    return json({ message: "Le format de formulaire reçu n’est pas accepté." }, 415);
  }

  let requestOrigin: string;
  try {
    requestOrigin = new URL(request.url).origin;
  } catch {
    return json({ message: "La requête ne peut pas être vérifiée." }, 400);
  }
  if (request.headers.get("origin") !== requestOrigin) {
    return json({ message: "La requête ne peut pas être vérifiée." }, 403);
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return json({ message: "Le formulaire reçu n’est pas valide." }, 400);
  }

  const action = parseSignupAction(body);
  if (!action) {
    return json({ message: "Vérifiez les champs requis et leur format." }, 422);
  }

  const result = await forwardSignupAction(action, process.env.ESTM_BLOG_API_URL);
  return json({ message: result.message, uncertain: result.uncertain ?? false }, result.status);
}
