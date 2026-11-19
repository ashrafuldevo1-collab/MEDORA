// Simple in-memory rate limiter (per instance).
// Suitable for the demo deployment; swap for Redis/Upstash in multi-instance production.

const buckets = new Map<string, number[]>()

export function rateLimit(key: string, limit: number, windowMs: number): { allowed: boolean; retryAfterSec: number } {
  const now = Date.now()
  const arr = (buckets.get(key) || []).filter((ts) => now - ts < windowMs)
  if (arr.length >= limit) {
    const oldest = arr[0]
    const retryAfterSec = Math.max(1, Math.ceil((windowMs - (now - oldest)) / 1000))
    return { allowed: false, retryAfterSec }
  }
  arr.push(now)
  buckets.set(key, arr)
  // opportunistic cleanup
  if (buckets.size > 5000) {
    for (const [k, v] of buckets) {
      if (v.every((ts) => now - ts >= windowMs)) buckets.delete(k)
    }
  }
  return { allowed: true, retryAfterSec: 0 }
}

export function resetRateLimit(key: string) {
  buckets.delete(key)
}
