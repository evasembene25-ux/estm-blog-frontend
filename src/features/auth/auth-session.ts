import { createCipheriv, createDecipheriv, createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { cache } from "react";
import type { MemberProfile } from "@/domain/auth";
import { me } from "./auth-service";

const cookieName = "estm_member_session";

// Le jeton voyage chiffré (AES-256-GCM) dans un cookie HttpOnly : aucune mémoire serveur
// n’est nécessaire, donc la session fonctionne sur plusieurs instances (Vercel).
// En local sans secret : une clé temporaire, partagée entre les routes et les pages.
declare global {
  var __estmLocalSessionKey: Buffer | undefined;
}

function sessionKey(): Buffer | undefined {
  const secret = process.env.SESSION_SECRET;
  if (secret && secret.length >= 32) return createHash("sha256").update(secret).digest();
  if (process.env.NODE_ENV === "production") return undefined;
  globalThis.__estmLocalSessionKey ??= randomBytes(32);
  return globalThis.__estmLocalSessionKey;
}

export function isSessionConfigured(): boolean {
  return sessionKey() !== undefined;
}

function open(value: string | undefined): string | undefined {
  const key = sessionKey();
  if (!key || !value) return undefined;
  try {
    const data = Buffer.from(value, "base64url");
    const decipher = createDecipheriv("aes-256-gcm", key, data.subarray(0, 12), { authTagLength: 16 });
    decipher.setAuthTag(data.subarray(12, 28));
    return Buffer.concat([decipher.update(data.subarray(28)), decipher.final()]).toString("utf8");
  } catch {
    return undefined;
  }
}

export function createMemberSession(accessToken: string, secure: boolean): string {
  const key = sessionKey();
  if (!key) throw new Error("SESSION_SECRET manquant.");
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key, iv);
  const encrypted = Buffer.concat([cipher.update(accessToken, "utf8"), cipher.final()]);
  const value = Buffer.concat([iv, cipher.getAuthTag(), encrypted]).toString("base64url");
  return `${cookieName}=${value}; HttpOnly; SameSite=Lax; Path=/${secure ? "; Secure" : ""}`;
}

export function readMemberSession(request: Request): { accessToken: string } | undefined {
  const value = request.headers.get("cookie")?.split(";").map((part) => part.trim())
    .find((part) => part.startsWith(`${cookieName}=`))
    ?.slice(cookieName.length + 1);
  const accessToken = open(value);
  return accessToken ? { accessToken } : undefined;
}

export async function readCurrentMemberSession(): Promise<{ accessToken: string } | undefined> {
  const accessToken = open((await cookies()).get(cookieName)?.value);
  return accessToken ? { accessToken } : undefined;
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
  return result.ok ? result.member : null;
});
