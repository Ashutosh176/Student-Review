import { describe, expect, it } from 'vitest';
import { summarizeSignups } from './signupStats.js';

const now = new Date('2026-12-23T12:00:00Z'); // 17:30 in India
const ago = (days: number) => new Date(now.getTime() - days * 24 * 60 * 60 * 1000);

describe('summarizeSignups', () => {
  const users = [
    { createdAt: ago(0), googleId: 'g1', reviewCount: 1 },
    { createdAt: ago(1), googleId: 'g2', reviewCount: 0 },
    { createdAt: ago(2), googleId: null, reviewCount: 2 },
    { createdAt: ago(10), googleId: null, reviewCount: 0 },
    { createdAt: ago(20), googleId: 'g3', reviewCount: 0 },
  ];

  it('splits Google and email sign-ups and counts who reviewed', () => {
    const s = summarizeSignups(users, now);
    expect(s.last7d).toEqual({ google: 2, email: 1, googleWithReview: 1, emailWithReview: 1 });
    expect(s.last30d).toEqual({ google: 3, email: 2, googleWithReview: 1, emailWithReview: 1 });
  });

  it('gives one row per India-time day, oldest first', () => {
    const s = summarizeSignups(users, now);
    expect(s.daily).toHaveLength(14);
    expect(s.daily[13]).toEqual({ date: '2026-12-23', google: 1, email: 0 });
    expect(s.daily[12]).toEqual({ date: '2026-12-22', google: 1, email: 0 });
    expect(s.daily[11]).toEqual({ date: '2026-12-21', google: 0, email: 1 });
    expect(s.daily.reduce((n, d) => n + d.google + d.email, 0)).toBe(4); // the 20-day-old one is outside the 14 days
  });

  it('buckets by India date, not UTC', () => {
    // 20:00 UTC on 22 Dec is 01:30 on 23 Dec in India.
    const s = summarizeSignups([{ createdAt: new Date('2026-12-22T20:00:00Z'), googleId: null, reviewCount: 0 }], now);
    expect(s.daily[13]).toEqual({ date: '2026-12-23', google: 0, email: 1 });
  });
});
