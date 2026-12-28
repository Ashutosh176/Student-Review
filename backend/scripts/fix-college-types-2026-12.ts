// One-off data fixes from the 28 Dec 2026 type check (all 277 colleges):
// 1. Hides the "TestOrg" test record (REJECTED, nothing deleted; restorable
//    from Admin → Colleges).
// 2. Corrects the type of 11 colleges that were filed under the wrong kind.
// Only touches a row whose type is still the old value, so it is safe to re-run.
// Run: npx tsx scripts/fix-college-types-2026-12.ts
import { PrismaClient, InstitutionType } from '@prisma/client';

const prisma = new PrismaClient();

const TYPE_FIXES: [slug: string, from: InstitutionType, to: InstitutionType][] = [
  ['osmania-university', 'ARTS_SCIENCE_COLLEGE', 'STATE_UNIVERSITY'],
  ['pondicherry-university', 'ARTS_SCIENCE_COLLEGE', 'STATE_UNIVERSITY'],
  ['savitribai-phule-pune-university', 'ARTS_SCIENCE_COLLEGE', 'STATE_UNIVERSITY'],
  ['presidency-university-kolkata', 'ARTS_SCIENCE_COLLEGE', 'STATE_UNIVERSITY'],
  ['university-of-allahabad', 'ARTS_SCIENCE_COLLEGE', 'STATE_UNIVERSITY'],
  ['visva-bharati-university', 'ARTS_SCIENCE_COLLEGE', 'STATE_UNIVERSITY'],
  ['christ-university', 'ARTS_SCIENCE_COLLEGE', 'DEEMED_UNIVERSITY'],
  ['indian-institute-of-science', 'ARTS_SCIENCE_COLLEGE', 'DEEMED_UNIVERSITY'],
  ['graphic-era-deemed-to-be-university', 'PRIVATE_UNIVERSITY', 'DEEMED_UNIVERSITY'],
  ['chandigarh-group-of-colleges', 'PRIVATE_UNIVERSITY', 'ENGINEERING_COLLEGE'],
  ['institute-management-of-studies-roorkee', 'STATE_UNIVERSITY', 'MANAGEMENT_INSTITUTE'],
];

async function main() {
  const test = await prisma.institution.findUnique({
    where: { slug: 'testorg' },
    select: { id: true, status: true, _count: { select: { reviews: true } } },
  });
  if (!test) console.log('TestOrg: not found');
  else if (test.status === 'REJECTED') console.log('TestOrg: already hidden');
  else if (test._count.reviews > 0) console.log(`TestOrg: NOT hidden, it has ${test._count.reviews} review(s); check in Admin`);
  else {
    await prisma.institution.update({
      where: { id: test.id },
      data: { status: 'REJECTED', rejectionReason: 'Internal test record, not a real institution' },
    });
    console.log(`TestOrg: hidden (was ${test.status})`);
  }

  for (const [slug, from, to] of TYPE_FIXES) {
    const res = await prisma.institution.updateMany({ where: { slug, type: from }, data: { type: to } });
    const now = await prisma.institution.findUnique({ where: { slug }, select: { type: true } });
    console.log(`${slug}: ${res.count ? `${from} -> ${to}` : `unchanged (now ${now?.type ?? 'not found'})`}`);
  }
}

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
