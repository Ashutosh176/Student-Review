// Imports official NIRF placement figures (prisma/data/nirf-<year>-placements.json)
// into institutions.placementStats. The JSON was built from each institution's
// NIRF data PDF ("Placement & higher studies for previous 3 years"): graduates
// in minimum time, number placed, median salary and number in higher studies,
// per programme length (UG 3/4/5-year, PG 1/2/3-year, ...).
//
// Safe to re-run: it overwrites placementStats for the colleges in the file
// and leaves every other college untouched.
//
// Run: npx tsx scripts/import-nirf-placements.ts [prisma/data/nirf-2025-placements.json]
import fs from 'node:fs';
import { PrismaClient, Prisma } from '@prisma/client';

const prisma = new PrismaClient();
const file = process.argv[2] ?? 'prisma/data/nirf-2025-placements.json';

interface NirfFile {
  source: string;
  year: number;
  institutions: Record<string, { nirfId: string; sourceUrl: string; sections: { programme: string; rows: unknown[] }[] }>;
}

async function main() {
  const data = JSON.parse(fs.readFileSync(file, 'utf8')) as NirfFile;
  let updated = 0;
  const missing: string[] = [];
  for (const [slug, inst] of Object.entries(data.institutions)) {
    const found = await prisma.institution.findUnique({ where: { slug }, select: { id: true } });
    if (!found) {
      missing.push(slug);
      continue;
    }
    await prisma.institution.update({
      where: { id: found.id },
      data: {
        placementStats: { source: data.source, year: data.year, nirfId: inst.nirfId, sourceUrl: inst.sourceUrl, sections: inst.sections } as Prisma.InputJsonValue,
      },
    });
    updated++;
  }
  console.log(`Done: placement data for ${updated} colleges.${missing.length ? ` Not found: ${missing.join(', ')}` : ''}`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
