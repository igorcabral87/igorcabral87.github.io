export const PORTFOLIO_SIGNED_URL_TTL_SECONDS = 60 * 60;
// Server-only fetch window for public media; this link is never sent to visitors.
export const PUBLIC_MEDIA_FETCH_TTL_SECONDS = 60;
export const PUBLIC_MEDIA_QUERY_STALE_TIME_MS = 55 * 60 * 1000;

const PRIVATE_PORTFOLIO_PREFIX = "portfolio://";

export function privatePortfolioPath(value: string): string | null {
  if (!value.startsWith(PRIVATE_PORTFOLIO_PREFIX)) return null;
  const path = value.slice(PRIVATE_PORTFOLIO_PREFIX.length);
  if (!path || path.startsWith("/") || path.split("/").includes("..")) return null;
  return path;
}

export function portfolioMediaUrl(value: string, origin: string): string {
  const path = privatePortfolioPath(value);
  if (!path) return value;
  const url = new URL("/api/public/portfolio", origin);
  url.searchParams.set("path", path);
  return url.href;
}
