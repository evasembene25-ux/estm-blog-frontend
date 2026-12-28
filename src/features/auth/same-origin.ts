export function hasSameOrigin(request: Request): boolean {
  try {
    const origin = request.headers.get("origin");
    if (!origin) return false;
    const supplied = new URL(origin);
    if (origin !== supplied.origin || !["http:", "https:"].includes(supplied.protocol)) return false;
    const requestUrl = new URL(request.url);
    if (supplied.origin === requestUrl.origin) return true;
    const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
    const protocol = request.headers.get("x-forwarded-proto")?.split(",")[0].trim()
      ?? requestUrl.protocol.slice(0, -1);
    return Boolean(host && supplied.origin === `${protocol}://${host}`);
  } catch {
    return false;
  }
}
