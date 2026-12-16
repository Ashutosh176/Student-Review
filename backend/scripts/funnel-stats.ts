// Read-only review funnel: sign-ups -> verification attempts -> verified -> reviews.
// Prints aggregate counts only (no names or emails).
// Run: npx tsx scripts/funnel-stats.ts
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const since = new Date('2026-10-16T00:00:00Z');
  const [users, usersSince, verif, verifSince, reviews, reviewsSince] = await Promise.all([
    prisma.user.count(),
    prisma.user.count({ where: { createdAt: { gte: since } } }),
    prisma.studentVerification.groupBy({ by: ['method', 'status'], _count: true }),
    prisma.studentVerification.groupBy({ by: ['method', 'status'], _count: true, where: { createdAt: { gte: since } } }),
    prisma.review.groupBy({ by: ['status'], _count: true }),
    prisma.review.groupBy({ by: ['status'], _count: true, where: { createdAt: { gte: since } } }),
  ]);
  const usersWithVerif = await prisma.studentVerification.findMany({ distinct: ['userId'], select: { userId: true } });
  const verifiedUsers = await prisma.studentVerification.findMany({ where: { status: 'VERIFIED' }, distinct: ['userId'], select: { userId: true } });
  const reviewers = await prisma.review.findMany({ distinct: ['userId'], select: { userId: true } });
  const verifiedNoReview = verifiedUsers.filter((v) => !reviewers.some((r) => r.userId === v.userId)).length;

  const fmt = (rows: { _count: number; [k: string]: unknown }[]) => rows.map((r) => `${Object.values(r).filter((v) => typeof v === 'string').join('/')}=${r._count}`).join(', ') || 'none';
  console.log(`users: ${users} total, ${usersSince} since 16 Oct`);
  console.log(`users who started verification: ${usersWithVerif.length}; verified: ${verifiedUsers.length}; verified but no review: ${verifiedNoReview}`);
  console.log(`verifications (all): ${fmt(verif)}`);
  console.log(`verifications (since 16 Oct): ${fmt(verifSince)}`);
  console.log(`reviews (all): ${fmt(reviews)}`);
  console.log(`reviews (since 16 Oct): ${fmt(reviewsSince)}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
