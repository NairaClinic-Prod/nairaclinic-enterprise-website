export function getEnterpriseApiBaseUrl(): string {
  const envUrl =
    process.env.NEXT_PUBLIC_API_BASE_URL ??
    process.env.NEXT_PUBLIC_API_URL ??
    "";

  const cleanedEnv = String(envUrl || "").trim().replace(/\/$/, "");
  if (cleanedEnv) return cleanedEnv;

  // Fallback for production builds where env wasn't injected:
  // infer `https://api.<DOMAIN>/api/v1` from current origin.
  if (typeof window !== "undefined") {
    const origin = window.location.origin;
    const apiOrigin = origin
      .replace("://enterprise.", "://api.")
      .replace("://admin.", "://api.")
      .replace("://patient.", "://api.");
    if (apiOrigin !== origin) return `${apiOrigin}/api/v1`;
    // If already on api subdomain, just append.
    if (window.location.hostname.startsWith("api.")) return `${origin}/api/v1`;
    // Dev convenience: the backend listens on 3004 (see backend .env PORT).
    if (window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1") {
      return "http://localhost:3004/api/v1";
    }
  }

  // Last resort: keep dev default, but never in production.
  if (process.env.NODE_ENV !== "production") return "http://localhost:3004/api/v1";
  return "";
}
