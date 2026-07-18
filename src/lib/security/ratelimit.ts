/**
 * Lightweight in-memory rate limiter for Next.js API routes.
 *
 * Uses a sliding-window token-bucket per IP. Resets automatically via TTL cleanup.
 * NOT suitable for multi-instance deployments (use Redis there) — fine for single-instance/Vercel Edge.
 */

interface Bucket {
  count: number;
  resetAt: number;
}

const store = new Map<string, Bucket>();

// Prune expired entries every 5 minutes to avoid memory leaks
setInterval(() => {
  const now = Date.now();
  for (const [key, bucket] of store.entries()) {
    if (bucket.resetAt < now) store.delete(key);
  }
}, 5 * 60 * 1_000);

export interface RateLimitConfig {
  /** Max requests allowed in the window */
  limit: number;
  /** Window duration in milliseconds */
  windowMs: number;
}

/**
 * Returns `true` if the request should be blocked (rate limit exceeded).
 * Call at the top of each API route handler.
 */
export function isRateLimited(ip: string, namespace: string, config: RateLimitConfig): boolean {
  const key = `${namespace}:${ip}`;
  const now = Date.now();
  const bucket = store.get(key);

  if (!bucket || bucket.resetAt < now) {
    // New or expired window — fresh bucket
    store.set(key, { count: 1, resetAt: now + config.windowMs });
    return false;
  }

  if (bucket.count >= config.limit) return true;

  bucket.count += 1;
  return false;
}

/**
 * Extract the real client IP from Next.js request headers.
 * Falls back to "unknown" if not available (e.g. local dev).
 */
export function getClientIp(request: Request): string {
  // Vercel / Cloudflare / standard proxies
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return request.headers.get("x-real-ip") ?? "unknown";
}
