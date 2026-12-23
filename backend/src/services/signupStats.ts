// Sign-ups split by how the account was created (Google vs email/password),
// and how many of those new users went on to write a review. Shown on
// Admin → Analytics to judge whether Google sign-in helps the review funnel.

export interface SignupUser {
  createdAt: Date;
  googleId: string | null;
  reviewCount: number;
}

export interface SignupBucket {
  google: number;
  email: number;
  googleWithReview: number;
  emailWithReview: number;
}

export interface SignupStats {
  last7d: SignupBucket;
  last30d: SignupBucket;
  // One row per day (India time), oldest first.
  daily: { date: string; google: number; email: number }[];
}

const DAY = 24 * 60 * 60 * 1000;
const istDate = (d: Date) => d.toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' }); // YYYY-MM-DD

function bucket(users: SignupUser[]): SignupBucket {
  const b: SignupBucket = { google: 0, email: 0, googleWithReview: 0, emailWithReview: 0 };
  for (const u of users) {
    const viaGoogle = Boolean(u.googleId);
    if (viaGoogle) b.google++;
    else b.email++;
    if (u.reviewCount > 0) {
      if (viaGoogle) b.googleWithReview++;
      else b.emailWithReview++;
    }
  }
  return b;
}

// An email account that later links Google also has a googleId; within these
// short windows that is rare enough to count it as a Google sign-up.
export function summarizeSignups(users: SignupUser[], now: Date, days = 14): SignupStats {
  const inLast = (n: number) => users.filter((u) => u.createdAt.getTime() >= now.getTime() - n * DAY);
  const daily = Array.from({ length: days }, (_, i) => ({ date: istDate(new Date(now.getTime() - (days - 1 - i) * DAY)), google: 0, email: 0 }));
  const byDate = new Map(daily.map((d) => [d.date, d]));
  for (const u of users) {
    const row = byDate.get(istDate(u.createdAt));
    if (!row) continue;
    if (u.googleId) row.google++;
    else row.email++;
  }
  return { last7d: bucket(inLast(7)), last30d: bucket(inLast(30)), daily };
}
