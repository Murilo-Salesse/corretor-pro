import { HttpInterceptorFn, HttpResponse } from '@angular/common/http';
import { of, tap } from 'rxjs';

const CACHE_TTL_MS = 5 * 60 * 60 * 1000; // 5 hours
const STORAGE_PREFIX = 'kaza_http_cache_v1:';

interface CacheEntry {
  expiresAt: number;
  body: unknown;
}

const memoryCache = new Map<string, CacheEntry>();

/** Clears all cached GET responses (called on mutations and logout). */
export function clearApiCache(): void {
  memoryCache.clear();
  try {
    const keysToRemove: string[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith(STORAGE_PREFIX)) {
        keysToRemove.push(k);
      }
    }
    keysToRemove.forEach((k) => localStorage.removeItem(k));
  } catch {
    // Ignore storage quota/privacy errors
  }
}

function readCache(key: string): unknown | null {
  const now = Date.now();
  const mem = memoryCache.get(key);
  if (mem) {
    if (mem.expiresAt > now) return mem.body;
    memoryCache.delete(key);
  }

  try {
    const raw = localStorage.getItem(STORAGE_PREFIX + key);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CacheEntry;
    if (parsed.expiresAt > now) {
      memoryCache.set(key, parsed);
      return parsed.body;
    }
    localStorage.removeItem(STORAGE_PREFIX + key);
  } catch {
    // Ignore malformed cache
  }
  return null;
}

function writeCache(key: string, body: unknown): void {
  const entry: CacheEntry = {
    expiresAt: Date.now() + CACHE_TTL_MS,
    body,
  };
  memoryCache.set(key, entry);
  try {
    localStorage.setItem(STORAGE_PREFIX + key, JSON.stringify(entry));
  } catch {
    // Storage full — memory cache still works
  }
}

/**
 * Caches API GET requests for 5 hours (memory + localStorage) for instant navigation.
 * Automatically invalidates cache on any write (POST/PUT/PATCH/DELETE).
 */
export const cacheInterceptor: HttpInterceptorFn = (req, next) => {
  // Never cache external URLs (ViaCEP, etc.)
  if (!req.url.includes('/api/')) {
    return next(req);
  }

  // Any mutation invalidates cached GETs so fresh data is loaded immediately
  if (req.method !== 'GET') {
    return next(req).pipe(
      tap((event) => {
        if (event instanceof HttpResponse) {
          clearApiCache();
        }
      }),
    );
  }

  // Skip caching /auth/me so session status stays authoritative
  if (req.url.includes('/auth/me')) {
    return next(req);
  }

  const cacheKey = req.urlWithParams;
  const cached = readCache(cacheKey);
  if (cached !== null) {
    return of(new HttpResponse({ status: 200, body: cached }));
  }

  return next(req).pipe(
    tap((event) => {
      if (event instanceof HttpResponse && event.status === 200) {
        writeCache(cacheKey, event.body);
      }
    }),
  );
};
