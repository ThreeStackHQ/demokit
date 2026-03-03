interface RateLimitResult {
  success: boolean;
  remaining: number;
}

// In-memory fallback store
const inMemoryStore = new Map<string, { count: number; resetAt: number }>();

function inMemoryRateLimit(
  key: string,
  limit: number,
  windowMs: number
): RateLimitResult {
  const now = Date.now();
  const entry = inMemoryStore.get(key);

  if (!entry || now > entry.resetAt) {
    inMemoryStore.set(key, { count: 1, resetAt: now + windowMs });
    return { success: true, remaining: limit - 1 };
  }

  entry.count++;
  const remaining = Math.max(0, limit - entry.count);
  return { success: entry.count <= limit, remaining };
}

export async function rateLimit(
  ip: string,
  limit = 60,
  windowSeconds = 60
): Promise<RateLimitResult> {
  const key = `rl:public:${ip}`;

  if (
    process.env.UPSTASH_REDIS_REST_URL &&
    process.env.UPSTASH_REDIS_REST_TOKEN
  ) {
    try {
      const { Redis } = await import("@upstash/redis");
      const { Ratelimit } = await import("@upstash/ratelimit");
      const redis = new Redis({
        url: process.env.UPSTASH_REDIS_REST_URL,
        token: process.env.UPSTASH_REDIS_REST_TOKEN,
      });
      const ratelimit = new Ratelimit({
        redis,
        limiter: Ratelimit.slidingWindow(limit, `${windowSeconds} s`),
        prefix: "rl:public",
      });
      const result = await ratelimit.limit(ip);
      return { success: result.success, remaining: result.remaining };
    } catch {
      // Fallback to in-memory
    }
  }

  return inMemoryRateLimit(key, limit, windowSeconds * 1000);
}
