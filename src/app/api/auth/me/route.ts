import { me } from "@/features/auth/auth-service";
import {
  clearMemberSessionCookie,
  invalidateMemberSession,
  isSecureRequest,
  readMemberSession,
} from "@/features/auth/auth-session";

function json(body: object, status: number, cookie?: string) {
  const headers = new Headers({
    "cache-control": "private, no-store",
    "content-type": "application/json",
  });
  if (cookie) headers.set("set-cookie", cookie);
  return new Response(JSON.stringify(body), { status, headers });
}

export async function GET(request: Request) {
  const session = readMemberSession(request);
  if (!session) {
    return json(
      { message: "Aucune session membre active." },
      401,
      clearMemberSessionCookie(isSecureRequest(request)),
    );
  }

  const result = await me(session.accessToken);
  if (!result.ok) {
    if (result.status === 401) {
      invalidateMemberSession(session.id);
      return json(
        { message: "La session a expiré. Connectez-vous à nouveau." },
        401,
        clearMemberSessionCookie(isSecureRequest(request)),
      );
    }
    return json({ message: result.message }, result.status);
  }

  return json({ member: { display_name: result.member.display_name } }, 200);
}
