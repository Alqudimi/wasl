/**
 * دلو الرموز (Token Bucket) — عدّاد معدل صغير ونقي.
 * سعة الدلو تحدد الانفجار المسموح، وسرعة الملء تحدد المعدل المستمر.
 */
export interface TokenBucketState {
  tokens: number;
  lastRefillMs: number;
}

export function createBucket(capacity: number, _refillPerMinute: number, nowMs: number): TokenBucketState {
  return { tokens: capacity, lastRefillMs: nowMs };
}

/** يحاول استهلاك رمز واحد — يعيد true إن سُمح بالطلب. */
export function tryConsume(state: TokenBucketState, capacity: number, refillPerMinute: number, nowMs: number): boolean {
  const refillRatePerMs = refillPerMinute / 60_000;
  const elapsed = Math.max(0, nowMs - state.lastRefillMs);
  state.tokens = Math.min(capacity, state.tokens + elapsed * refillRatePerMs);
  state.lastRefillMs = nowMs;

  if (state.tokens >= 1) {
    state.tokens -= 1;
    return true;
  }
  return false;
}
