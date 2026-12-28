import { randomUUID } from "node:crypto";
import { cookies } from "next/headers";
import { cache } from "react";
import type { MemberProfile } from "@/domain/auth";
import { me } from "./auth-service";

const cookieName = "estm_member_session";

type MemberSession = { accessToken: string };

declare global {
  var __estmMemberSessions: Map<string, MemberSession> | undefined;
}

function sessionStore(): Map<string, MemberSession> {
  globalThis.__estmMemberSessions ??= new Map<string, MemberSession>();
  return globalThis.__estmMemberSessions;
}

function validSessionId(value: string | undefined): value is string {
  return typeof value === "string" && /^[0-9a-f-]{36}$/i.test(value);
}

export function createMemberSession(accessToken: string, secure: boolean): string {
  const sessionId = randomUUID();
  sessionStore().set(sessionId, { accessToken });
  return `${cookieName}=${sessionId}; HttpOnly; SameSite=Lax; Path=/${secure ? "; Secure" : ""}`;
}

export function readMemberSession(request: Request): { id: string; accessToken: string } | undefined {
  const cookieHeader = request.headers.get("cookie");
  if (!cookieHeader) return undefined;

  const rawValue = cookieHeader.split(";").map((part) => part.trim())
    .find((part) => part.startsWith(`${cookieName}=`))
    ?.slice(cookieName.length + 1);
  if (!validSessionId(rawValue)) return undefined;

  const session = sessionStore().get(rawValue);
  return session ? { id: rawValue, accessToken: session.accessToken } : undefined;
}

export async function readCurrentMemberSession():
  Promise<{ id: string; accessToken: string } | undefined> {
  const cookieStore = await cookies();
  const id = cookieStore.get(cookieName)?.value;
  if (!validSessionId(id)) return undefined;

  const session = sessionStore().get(id);
  return session ? { id, accessToken: session.accessToken } : undefined;
}

export function invalidateMemberSession(id: string): void {
  sessionStore().delete(id);
}

export function clearMemberSessionCookie(secure: boolean): string {
  return `${cookieName}=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0${secure ? "; Secure" : ""}`;
}

export function isSecureRequest(request: Request): boolean {
  try {
    const requestUrl = new URL(request.url);
    return requestUrl.protocol === "https:"
      || request.headers.get("x-forwarded-proto")?.split(",")[0].trim() === "https";
  } catch {
    return false;
  }
}

// cache() : un seul appel à /me par page, même si plusieurs zones demandent le membre.
export const currentMember = cache(async (): Promise<MemberProfile | null> => {
  const session = await readCurrentMemberSession();
  if (!session) return null;

  const result = await me(session.accessToken);
  if (!result.ok) {
    if (result.status === 401) invalidateMemberSession(session.id);
    return null;
  }
  return result.member;
});
