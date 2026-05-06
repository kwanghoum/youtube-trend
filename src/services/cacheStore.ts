import { CACHE_TTL_MS } from '../config';

interface CacheEnvelope<T> {
  createdAt: number;
  value: T;
}

export function makeCacheKey(parts: unknown[]): string {
  return `yt-cache:${JSON.stringify(parts)}`;
}

export function getCached<T>(key: string, ttlMs = CACHE_TTL_MS): T | null {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CacheEnvelope<T>;
    if (Date.now() - parsed.createdAt > ttlMs) return null;
    return parsed.value;
  } catch {
    return null;
  }
}

export function setCached<T>(key: string, value: T): void {
  localStorage.setItem(key, JSON.stringify({ createdAt: Date.now(), value }));
}

export function clearTrendCache(): void {
  Object.keys(localStorage)
    .filter((key) => key.startsWith('yt-cache:'))
    .forEach((key) => localStorage.removeItem(key));
}
