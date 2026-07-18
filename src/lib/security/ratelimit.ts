/**
 * Lightweight in-memory rate limiter for Next.js API routes.
 *
 * This is intentionally process-local for demo deployments. Use a shared store
 * such as Redis for multi-instance production rate limiting.
 */

interface Bucket {
  count: number;
  resetAt: number;
}

const store = new Map<string, Bucket>();
const PRUNE_INTERVAL_MS = 5 * 60 * 1_000;
let nextPruneAt = 0;

export interface RateLimitConfig {
  /** Max requests allowed in the window. */
  limit: number;
  /** Window duration in milliseconds. */
  windowMs: number;
}

function pruneExpired(now: number) {
  if (now < nextPruneAt) return;
  nextPruneAt = now + PRUNE_INTERVAL_MS;

  for (const [key, bucket] of store.entries()) {
    if (bucket.resetAt < now) store.delete(key);
  }
}

function normalizeIp(value: string): string {
  const trimmed = value.trim();
  if (!trimmed) return "unknown";
  return trimmed.replace(/[^a-zA-Z0-9:.\-_[\]]/g, "").slice(0, 80) || "unknown";
}

/**
 * Returns true when a request should be blocked.
 */
export function isRateLimited(ip: string, namespace: string, config: RateLimitConfig): boolean {
  const now = Date.now();
  pruneExpired(now);

  const limit = Math.max(1, Math.floor(config.limit));
  const windowMs = Math.max(1_000, Math.floor(config.windowMs));
  const key = `${namespace}:${normalizeIp(ip)}`;
  const bucket = store.get(key);

  if (!bucket || bucket.resetAt < now) {
    store.set(key, { count: 1, resetAt: now + windowMs });
    return false;
  }

  if (bucket.count >= limit) return true;

  bucket.count += 1;
  return false;
}

/**
 * Extract the best available client IP from common proxy headers.
 */
export function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return normalizeIp(forwarded.split(",")[0]);
  return normalizeIp(request.headers.get("x-real-ip") ?? "unknown");
}

export function clearRateLimitStoreForTests() {
  store.clear();
  nextPruneAt = 0;
}