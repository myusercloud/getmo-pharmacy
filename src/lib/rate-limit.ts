type Bucket = { count: number; resetAt: number };

const buckets = new Map<string, Bucket>();

/**
 * Simple in-memory fixed-window limiter. Suitable for a single Node instance.
 * For multi-instance production deployments, back this with Redis/Upstash —
 * the function signature is intentionally provider-agnostic.
 */
export function rateLimit(
  key: string,
  limit = Number(process.env.RATE_LIMIT_MAX_REQUESTS || 30),
  windowSeconds = Number(process.env.RATE_LIMIT_WINDOW_SECONDS || 60),
) {
  const now = Date.now();
  const bucket = buckets.get(key);
  if (!bucket || bucket.resetAt < now) {
    buckets.set(key, { count: 1, resetAt: now + windowSeconds * 1000 });
    return { allowed: true, remaining: limit - 1, resetAt: now + windowSeconds * 1000 };
  }
  if (bucket.count >= limit) {
    return { allowed: false, remaining: 0, resetAt: bucket.resetAt };
  }
  bucket.count += 1;
  return { allowed: true, remaining: limit - bucket.count, resetAt: bucket.resetAt };
}

export function clientKey(headers: Headers, scope: string) {
  const ip =
    headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    headers.get("x-real-ip") ||
    "unknown";
  return `${scope}:${ip}`;
}
