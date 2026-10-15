import { headers } from "next/headers";

type Bucket = { count: number; resetAt: number };

// in-memory limiter — resets on server restart, fine for a single-server MVP
const buckets = new Map<string, Bucket>();

function cleanup() {
  const now = Date.now();
  for (const [key, bucket] of buckets) {
    if (bucket.resetAt < now) buckets.delete(key);
  }
}

/** caller identity: IP address from proxy headers */
async function callerKey(scope: string) {
  const h = await headers();
  const ip =
    h.get("x-forwarded-for")?.split(",")[0].trim() ||
    h.get("x-real-ip") ||
    "unknown";
  return `${scope}:${ip}`;
}

/**
 * Returns false when the caller is over the limit.
 * maxAttempts per windowMs per IP, per scope (login/admin-login/signup/...).
 */
export async function rateLimit(
  scope: string,
  maxAttempts = 5,
  windowMs = 10 * 60 * 1000
): Promise<boolean> {
  cleanup();
  const key = await callerKey(scope);
  const now = Date.now();
  const bucket = buckets.get(key);

  if (!bucket || bucket.resetAt < now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }
  bucket.count += 1;
  return bucket.count <= maxAttempts;
}

export function rateLimitMessage(waitMinutes: number) {
  return `محاولات كتير أوي — استنى ${waitMinutes} دقيقة وجرب تاني`;
}
