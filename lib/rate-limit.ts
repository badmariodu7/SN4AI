/**
 * In-memory rate limit for login attempts (5 tries then block).
 * For production, use Redis with the same key pattern.
 */

const attempts = new Map<string, { count: number; blockedUntil: number }>();
const MAX_ATTEMPTS = 5;
const BLOCK_MINUTES = 15;

export function checkRateLimit(key: string): { allowed: boolean; remaining: number } {
  const now = Date.now();
  const entry = attempts.get(key);
  if (!entry) {
    return { allowed: true, remaining: MAX_ATTEMPTS - 1 };
  }
  if (entry.blockedUntil > now) {
    return { allowed: false, remaining: 0 };
  }
  if (entry.count >= MAX_ATTEMPTS) {
    entry.blockedUntil = now + BLOCK_MINUTES * 60 * 1000;
    return { allowed: false, remaining: 0 };
  }
  return { allowed: true, remaining: MAX_ATTEMPTS - entry.count - 1 };
}

export function recordFailedAttempt(key: string): void {
  const now = Date.now();
  const entry = attempts.get(key);
  if (!entry) {
    attempts.set(key, { count: 1, blockedUntil: 0 });
    return;
  }
  if (entry.blockedUntil > now) return;
  entry.count += 1;
  if (entry.count >= MAX_ATTEMPTS) {
    entry.blockedUntil = now + BLOCK_MINUTES * 60 * 1000;
  }
}

export function clearAttempts(key: string): void {
  attempts.delete(key);
}
