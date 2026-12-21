// Read-only: colleges with the most real page views in the last N days (default 30),
// with their review counts. Use it to pick colleges for review drives.
// Run: npx tsx scripts/top-viewed.ts [days]
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();
const days = Number(process.argv[2] ?? 30);

async function main() {
  const from = new Date(Date.now() - (days - 1) * 24 * 60 * 60 * 1000);
  from.setUTCHours(0, 0, 0, 0);
  const rows = await prisma.institutionPageView.groupBy({
    by: ['institutionId'],
    where: { day: { gte: from } },
    _sum: { views: true },
    orderBy: { _sum: { views: 'desc' } },
    take: 25,
  });
  const total = await prisma.institutionPageView.aggregate({ where: { day: { gte: from } }, _sum: { views: true } });
  const insts = await prisma.institution.findMany({
    where: { id: { in: rows.map((r) => r.institutionId) } },
    select: { id: true, name: true, _count: { select: { reviews: { where: { status: 'APPROVED' } } } } },
  });
  console.log(`views in the last ${days} days: ${total._sum.views ?? 0} across all colleges`);
  for (const r of rows) {
    const i = insts.find((x) => x.id === r.institutionId);
    console.log(`${String(r._sum.views).padStart(5)}  ${i?.name} (reviews: ${i?._count.reviews ?? 0})`);
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
