// Corrects the garbled name "Institute Management of Studies, Roorkee" to the
// official "Institute of Management Studies, Roorkee" (as on imsroorkee.org).
// The slug is kept so existing links keep working. Safe to re-run.
// Run: npx tsx scripts/fix-ims-roorkee-name.ts
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

prisma.institution
  .updateMany({
    where: { slug: 'institute-management-of-studies-roorkee', name: 'Institute Management of Studies, Roorkee' },
    data: { name: 'Institute of Management Studies, Roorkee' },
  })
  .then((r) => console.log(r.count ? 'Renamed to "Institute of Management Studies, Roorkee"' : 'Already correct or not found'))
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
