import type { NextFunction, Request, Response } from 'express';
import rateLimit from 'express-rate-limit';

// Public, read-only pages that search-engine renders (frontend/middleware.ts on
// Vercel) fetch on every crawler visit. All of those fetches come from a
// handful of Vercel IPs, so under the general per-IP limiter a crawl burst
// got 429s and crawlers silently received the empty SPA shell instead of the
// college page. These paths get a short in-memory cache and their own, much
// higher limit.
const PUBLIC_READ = /^\/(api\/(institutions|guides|rankings|faqs)|sitemap\.xml)(\/|$|\?)/;

export function isPublicRead(req: Request): boolean {
  return req.method === 'GET' && !req.headers.authorization && PUBLIC_READ.test(req.originalUrl);
}

const TTL_MS = 2 * 60 * 1000;
const MAX_ENTRIES = 1000;
const cache = new Map<string, { at: number; status: number; body: unknown }>();

export function clearPublicCache() {
  cache.clear();
}

export function publicCache(req: Request, res: Response, next: NextFunction) {
  if (!isPublicRead(req)) return next();
  const key = req.originalUrl;
  const hit = cache.get(key);
  if (hit && Date.now() - hit.at < TTL_MS) {
    res.setHeader('X-Cache', 'HIT');
    res.status(hit.status).json(hit.body);
    return;
  }
  if (hit) cache.delete(key);

  const json = res.json.bind(res);
  res.json = (body: unknown) => {
    if (res.statusCode === 200) {
      if (cache.size >= MAX_ENTRIES) cache.delete(cache.keys().next().value as string); // oldest first
      cache.set(key, { at: Date.now(), status: 200, body });
    }
    res.setHeader('X-Cache', 'MISS');
    return json(body);
  };
  next();
}

// Generous ceiling for the public read paths; everything else stays on the
// general limiter.
export const publicReadLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 3000,
  standardHeaders: true,
  legacyHeaders: false,
  skip: (req) => !isPublicRead(req),
  message: { success: false, message: 'Too many requests, please try again later.' },
});
