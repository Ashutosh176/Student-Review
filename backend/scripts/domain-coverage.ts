// Read-only: which colleges have student email domains (so students can verify
// by email OTP instead of uploading an ID). Prints college names and domains only.
// Run: npx tsx scripts/domain-coverage.ts
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// Colleges with the most Google impressions, 8-14 Dec 2026 (Search Console).
const TOP = [
  'osmania-university',
  'miranda-house',
  'loyola-college-chennai',
  'st-xaviers-college-mumbai',
  'shri-ram-college-of-commerce',
  'university-of-calcutta',
  'anna-university',
  'presidency-university',
  'indian-institute-of-technology-bhubaneswar',
  'sastra-deemed-university',
];

async function main() {
  const all = await prisma.institution.findMany({
    where: { status: 'APPROVED' },
    select: { slug: true, name: true, emailDomains: true, _count: { select: { reviews: true } } },
  });
  const withDomain = all.filter((i) => i.emailDomains.length > 0).length;
  console.log(`approved colleges: ${all.length}; with an email domain: ${withDomain}; without: ${all.length - withDomain}`);
  console.log('--- top-impression colleges ---');
  for (const slug of TOP) {
    const i = all.find((x) => x.slug === slug);
    if (!i) {
      console.log(`${slug}: NOT FOUND`);
      continue;
    }
    const d = i.emailDomains.map((e) => (e as unknown as { domain: string }).domain).join(', ');
    console.log(`${i.name}: ${d || 'NO DOMAIN'} (reviews ${i._count.reviews})`);
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
