import { logout } from "@/features/auth/auth-service";
import {
  clearMemberSessionCookie,
  invalidateMemberSession,
  isSecureRequest,
  readMemberSession,
} from "@/features/auth/auth-session";

function json(body: object, status: number, cookie: string) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "cache-control": "private, no-store",
      "content-type": "application/json",
      "set-cookie": cookie,
    },
  });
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
    return new Response(JSON.stringify({ message: "La requête ne peut pas être vérifiée." }), {
      status: 403,
      headers: {
        "cache-control": "private, no-store",
        "content-type": "application/json",
      },
    });
  }

  const secure = isSecureRequest(request);
  const session = readMemberSession(request);
  if (!session) {
    return json({ message: "Votre session sur ce site est fermée." }, 200, clearMemberSessionCookie(secure));
  }

  invalidateMemberSession(session.id);
  const result = await logout(session.accessToken);
  if (result.ok) {
    return json({ message: "Votre session est fermée sur ce site et auprès du service." }, 200, clearMemberSessionCookie(secure));
  }
  if (result.status === 401) {
    return json(
      { message: "Votre session sur ce site est fermée. La session du service était absente ou invalide." },
      200,
      clearMemberSessionCookie(secure),
    );
  }
  return json(
    { message: "Votre session sur ce site est fermée. La déconnexion du service n’a pas pu être confirmée." },
    200,
    clearMemberSessionCookie(secure),
  );
}
