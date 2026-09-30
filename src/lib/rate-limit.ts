import { RATE_LIMIT_MAX, RATE_LIMIT_WINDOW } from './constants';

const store = new Map<string, number[]>();

export function checkRateLimit(key: string): { allowed: boolean; retryAfter?: number } {
  const now = Date.now();
  const windowStart = now - RATE_LIMIT_WINDOW;

  let attempts = store.get(key) || [];
  attempts = attempts.filter((time) => time > windowStart);
  
  if (attempts.length >= RATE_LIMIT_MAX) {
    const oldestAttempt = attempts[0];
    const retryAfter = RATE_LIMIT_WINDOW - (now - oldestAttempt);
    return { allowed: false, retryAfter };
  }

  attempts.push(now);
  store.set(key, attempts);

  // Periodic cleanup
  if (Math.random() < 0.1) {
    store.forEach((attemptTimes, storeKey) => {
      const valid = attemptTimes.filter((time) => time > windowStart);
      if (valid.length === 0) {
        store.delete(storeKey);
      } else {
        store.set(storeKey, valid);
      }
    });
  }

  return { allowed: true };
}
