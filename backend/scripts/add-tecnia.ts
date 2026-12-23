// Adds Tecnia Institute of Advanced Studies (Rohini, Delhi), which asked to be
// listed through the contact form on 23 Dec 2026. Idempotent: does nothing if
// the slug already exists. Run from backend: npx tsx scripts/add-tecnia.ts
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();
const slug = 'tecnia-institute-of-advanced-studies-delhi';

async function main() {
  if (await prisma.institution.findUnique({ where: { slug } })) {
    console.log('Tecnia already exists, nothing to do.');
    return;
  }
  const category = await prisma.institutionCategory.findUnique({ where: { slug: 'management' } });
  await prisma.institution.create({
    data: {
      name: 'Tecnia Institute of Advanced Studies',
      slug,
      type: 'MANAGEMENT_INSTITUTE',
      categoryId: category?.id ?? null,
      website: 'https://www.tecnia.in',
      description:
        'Tecnia Institute of Advanced Studies is in Rohini, Delhi, and is affiliated to Guru Gobind Singh Indraprastha University (GGSIPU). It offers MBA, MCA, BBA, BCA, B.Com (Hons) and BA (Journalism and Mass Communication).',
      entranceExams: ['CAT', 'CMAT', 'IPU CET'],
      admissionProcess:
        'Admission is through GGSIPU counselling: IPU CET (or CAT/CMAT for MBA) for postgraduate programmes, and IPU CET or merit as notified by the university for undergraduate programmes.',
      status: 'APPROVED',
      verified: true,
      locations: { create: { city: 'Delhi', state: 'Delhi', addressLine: '3 PSP, Institutional Area, Madhuban Chowk, Rohini, Delhi 110085', isPrimary: true } },
      courses: {
        create: [
          { name: 'MBA', level: 'PG', department: 'Management', durationYears: 2 },
          { name: 'MCA', level: 'PG', department: 'Computer Applications', durationYears: 2 },
          { name: 'BBA', level: 'UG', department: 'Management', durationYears: 3 },
          { name: 'BCA', level: 'UG', department: 'Computer Applications', durationYears: 3 },
          { name: 'B.Com (Hons)', level: 'UG', department: 'Commerce', durationYears: 3 },
          { name: 'BA (Journalism and Mass Communication)', level: 'UG', department: 'Media', durationYears: 3 },
        ],
      },
    },
  });
  console.log(`Added: https://studentreview.in/college/${slug}`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
