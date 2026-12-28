import type { LoginRequest, MemberProfile, TokenRead } from "@/domain/auth";

export type AuthFailure = {
  ok: false;
  status: number;
  message: string;
};

export type LoginResult =
  | { ok: true; accessToken: string; member: MemberProfile }
  | AuthFailure;

export type MemberResult =
  | { ok: true; member: MemberProfile }
  | AuthFailure;

export type LogoutResult =
  | { ok: true; remotelyConfirmed: true }
  | { ok: false; status: number; remotelyConfirmed: false };

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const unavailableMessage = "Le service de connexion est temporairement indisponible.";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isMemberProfile(value: unknown): value is MemberProfile {
  return (
    isRecord(value)
    && Number.isInteger(value.id)
    && typeof value.email === "string"
    && emailPattern.test(value.email)
    && typeof value.display_name === "string"
    && ["member", "student", "super_admin"].includes(String(value.role))
  );
}

function isTokenRead(value: unknown): value is TokenRead {
  return (
    isRecord(value)
    && typeof value.access_token === "string"
    && value.access_token.trim().length > 0
    && Number.isInteger(value.expires_in)
    && (value.token_type === undefined || typeof value.token_type === "string")
  );
}

export function parseLoginRequest(value: unknown): LoginRequest | undefined {
  if (!isRecord(value)) return undefined;

  const email = typeof value.email === "string" ? value.email.trim() : "";
  const password = value.password;
  if (
    !emailPattern.test(email)
    || typeof password !== "string"
    || password.length < 1
    || password.length > 1024
  ) {
    return undefined;
  }

  return { email, password };
}

function safeMessage(status: number): string {
  if (status === 401) return "L’adresse électronique ou le mot de passe est invalide.";
  if (status === 403) return "La connexion n’est pas autorisée pour ce compte.";
  if (status === 422) return "Vérifiez l’adresse électronique et le mot de passe.";
  if (status === 429) return "Trop de tentatives. Attendez avant de réessayer.";
  return unavailableMessage;
}

function apiBase(apiBaseUrl: string | undefined): URL | undefined {
  if (!apiBaseUrl) return undefined;
  try {
    const url = new URL(apiBaseUrl);
    if (
      !["http:", "https:"].includes(url.protocol)
      || url.username
      || url.password
      || url.search
      || url.hash
    ) {
      return undefined;
    }
    return url;
  } catch {
    return undefined;
  }
}

async function readJson(response: Response): Promise<unknown> {
  try {
    return await response.json() as unknown;
  } catch {
    return undefined;
  }
}

export async function me(
  accessToken: string,
  apiBaseUrl = process.env.ESTM_BLOG_API_URL,
  fetcher: typeof fetch = fetch,
): Promise<MemberResult> {
  const base = apiBase(apiBaseUrl);
  if (!base) return { ok: false, status: 503, message: unavailableMessage };

  try {
    const response = await fetcher(new URL("/api/v1/auth/me", base), {
      method: "GET",
      headers: {
        accept: "application/json",
        authorization: `Bearer ${accessToken}`,
      },
      cache: "no-store",
    });

    if (response.status !== 200) {
      return {
        ok: false,
        status: [401, 403, 429].includes(response.status) ? response.status : 503,
        message: safeMessage(response.status),
      };
    }

    const profile = await readJson(response);
    if (!isMemberProfile(profile)) {
      return { ok: false, status: 502, message: unavailableMessage };
    }
    return { ok: true, member: profile };
  } catch {
    return { ok: false, status: 503, message: unavailableMessage };
  }
}

export async function login(
  credentials: LoginRequest,
  apiBaseUrl = process.env.ESTM_BLOG_API_URL,
  fetcher: typeof fetch = fetch,
): Promise<LoginResult> {
  const base = apiBase(apiBaseUrl);
  if (!base) return { ok: false, status: 503, message: unavailableMessage };

  try {
    const response = await fetcher(new URL("/api/v1/auth/login", base), {
      method: "POST",
      headers: { accept: "application/json", "content-type": "application/json" },
      body: JSON.stringify({ email: credentials.email, password: credentials.password }),
      cache: "no-store",
    });

    if (response.status !== 200) {
      const status = [401, 403, 422, 429].includes(response.status) ? response.status : 503;
      return { ok: false, status, message: safeMessage(status) };
    }

    const token = await readJson(response);
    if (!isTokenRead(token)) {
      return { ok: false, status: 502, message: unavailableMessage };
    }

    const profile = await me(token.access_token, apiBaseUrl, fetcher);
    if (!profile.ok) return profile;
    return { ok: true, accessToken: token.access_token, member: profile.member };
  } catch {
    return { ok: false, status: 503, message: unavailableMessage };
  }
}

export async function logout(
  accessToken: string,
  apiBaseUrl = process.env.ESTM_BLOG_API_URL,
  fetcher: typeof fetch = fetch,
): Promise<LogoutResult> {
  const base = apiBase(apiBaseUrl);
  if (!base) return { ok: false, status: 503, remotelyConfirmed: false };

  try {
    const response = await fetcher(new URL("/api/v1/auth/logout", base), {
      method: "POST",
      headers: {
        accept: "application/json",
        authorization: `Bearer ${accessToken}`,
      },
      cache: "no-store",
    });
    if (response.status === 204) {
      return { ok: true, remotelyConfirmed: true };
    }
    return {
      ok: false,
      status: response.status === 401 ? 401 : 503,
      remotelyConfirmed: false,
    };
  } catch {
    return { ok: false, status: 503, remotelyConfirmed: false };
  }
}

export function sanitizeReturnTo(value: unknown): string {
  if (
    typeof value !== "string"
    || !value.startsWith("/")
    || value.startsWith("//")
    || value.includes("\\")
    || /[\u0000-\u001f\u007f]/.test(value)
  ) {
    return "/";
  }

  try {
    const parsed = new URL(value, "https://estm.invalid");
    // "/..//site" devient "//site" après normalisation : le navigateur quitterait le blog.
    if (parsed.origin !== "https://estm.invalid" || parsed.pathname.startsWith("//")) return "/";
    return `${parsed.pathname}${parsed.search}${parsed.hash}`;
  } catch {
    return "/";
  }
}
