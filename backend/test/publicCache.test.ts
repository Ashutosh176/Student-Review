import express from 'express';
import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';
import { clearPublicCache, publicCache } from '../src/middlewares/publicCache.js';

function makeApp() {
  let calls = 0;
  const app = express();
  app.use(publicCache);
  app.get('/api/institutions/:slug', (_req, res) => res.json({ n: ++calls }));
  app.get('/api/users/me', (_req, res) => res.json({ n: ++calls }));
  app.get('/api/guides/missing', (_req, res) => res.status(404).json({ n: ++calls }));
  return app;
}

describe('publicCache', () => {
  beforeEach(() => clearPublicCache());

  it('serves repeat anonymous reads of public pages from cache', async () => {
    const app = makeApp();
    const a = await request(app).get('/api/institutions/x');
    const b = await request(app).get('/api/institutions/x');
    expect(a.headers['x-cache']).toBe('MISS');
    expect(b.headers['x-cache']).toBe('HIT');
    expect(b.body).toEqual(a.body);
  });

  it('never caches signed-in requests or private paths', async () => {
    const app = makeApp();
    await request(app).get('/api/institutions/x').set('Authorization', 'Bearer t');
    const b = await request(app).get('/api/institutions/x').set('Authorization', 'Bearer t');
    expect(b.headers['x-cache']).toBeUndefined();
    await request(app).get('/api/users/me');
    const d = await request(app).get('/api/users/me');
    expect(d.body.n).toBe(4);
  });

  it('does not cache errors', async () => {
    const app = makeApp();
    await request(app).get('/api/guides/missing');
    const b = await request(app).get('/api/guides/missing');
    expect(b.status).toBe(404);
    expect(b.body.n).toBe(2);
  });
});
