// Adds the NIRF 2025-ranked colleges we did not list yet
// (prisma/data/nirf-2025-new-colleges.json: top 100 engineering, top 60
// universities, top 50 management, top 30 law, top 40 medical and top 40
// colleges, minus ones already on the site). Additive and idempotent: a slug
// that already exists is skipped, nothing is updated or deleted.
//
// Run: npx tsx prisma/seed-nirf-colleges.ts
// then: npx tsx scripts/import-nirf-placements.ts   (adds their placement data)
import fs from 'node:fs';
import { PrismaClient, InstitutionType } from '@prisma/client';

const prisma = new PrismaClient();

interface NewCollege {
  slug: string;
  name: string;
  type: InstitutionType;
  city: string;
  state: string;
  exams: string[];
  pgOnlyMedical?: boolean;
  nirf: { category: string; rank: number; id: string };
}

type Course = { name: string; level: 'UG' | 'PG' | 'DOCTORATE'; department?: string; durationYears?: number };
const c = (name: string, level: Course['level'], durationYears?: number, department?: string): Course => ({ name, level, durationYears, department });

const ENG = [
  c('B.Tech in Computer Science and Engineering', 'UG', 4, 'Computer Science and Engineering'),
  c('B.Tech in Electronics and Communication Engineering', 'UG', 4, 'Electronics and Communication Engineering'),
  c('B.Tech in Mechanical Engineering', 'UG', 4, 'Mechanical Engineering'),
  c('M.Tech in Computer Science and Engineering', 'PG', 2, 'Computer Science and Engineering'),
];
const UNI = [
  c('Undergraduate programmes in various disciplines', 'UG', 3),
  c('Postgraduate programmes in various disciplines', 'PG', 2),
  c('PhD in various disciplines', 'DOCTORATE', 3),
];
const MGMT = [c('MBA / PGDM (flagship two-year programme)', 'PG', 2, 'Management')];
const MED = [c('MBBS', 'UG', 5.5, 'Medicine'), c('MD (various specialisations)', 'PG', 3, 'Medicine'), c('MS (various specialisations)', 'PG', 3, 'Surgery')];
const MED_PG = [c('MD / MS (various specialisations)', 'PG', 3, 'Medicine'), c('DM / MCh (super-speciality)', 'PG', 3, 'Medicine')];
const LAW = [c('BA LLB (Hons.)', 'UG', 5, 'Law'), c('LLM', 'PG', 1, 'Law')];
const ARTS = [
  c('BA (Hons.) in various disciplines', 'UG', 3, 'Humanities and Social Sciences'),
  c('BSc (Hons.) in various disciplines', 'UG', 3, 'Sciences'),
  c('BCom (Hons.)', 'UG', 3, 'Commerce'),
];

const CATEGORY: Record<InstitutionType, string> = {
  IIT: 'iit',
  NIT: 'nit',
  IIIT: 'iiit',
  ENGINEERING_COLLEGE: 'engineering',
  DEEMED_UNIVERSITY: 'deemed-university',
  PRIVATE_UNIVERSITY: 'private-university',
  STATE_UNIVERSITY: 'state-university',
  MANAGEMENT_INSTITUTE: 'management',
  MEDICAL_COLLEGE: 'medical',
  LAW_SCHOOL: 'law',
  ARTS_SCIENCE_COLLEGE: 'arts-science',
  OTHER: 'state-university',
};

function courses(col: NewCollege): Course[] {
  if (col.type === 'MEDICAL_COLLEGE') return col.pgOnlyMedical ? MED_PG : MED;
  if (col.type === 'MANAGEMENT_INSTITUTE') return MGMT;
  if (col.type === 'LAW_SCHOOL') return LAW;
  if (col.type === 'ARTS_SCIENCE_COLLEGE') return ARTS;
  if (col.type === 'NIT' || col.type === 'ENGINEERING_COLLEGE' || col.nirf.category === 'Engineering') return ENG;
  return UNI;
}

function admission(col: NewCollege): string | null {
  if (!col.exams.length) return null;
  const list = col.exams.join(', ');
  const text: Partial<Record<InstitutionType, string>> = {
    NIT: `Undergraduate B.Tech admission is through ${list} followed by JoSAA counselling, with seats split between home-state and other-state quotas. Postgraduate M.Tech admission is generally through GATE (CCMT counselling).`,
    MANAGEMENT_INSTITUTE: `Admission to the flagship programme is through ${list}, followed by shortlisting, a written ability test or group discussion, and a personal interview.`,
    MEDICAL_COLLEGE: `Admission is through ${list}, with seats allotted via the applicable central or state counselling process based on rank and category.`,
    LAW_SCHOOL: `Admission is through ${list}, with seats allotted by merit rank and category.`,
  };
  return `${text[col.type] ?? `Admission is based on ${list}, followed by counselling or merit-based seat allotment as per the institution's policy.`} Check the official website for current eligibility, dates and cutoffs.`;
}

const CATEGORY_LABEL: Record<string, string> = {
  Engineering: 'engineering',
  University: 'university',
  Management: 'management',
  Law: 'law',
  Medical: 'medical',
  College: 'college',
};

async function main() {
  const list = JSON.parse(fs.readFileSync('prisma/data/nirf-2025-new-colleges.json', 'utf8')) as NewCollege[];
  const categories = await prisma.institutionCategory.findMany();
  const categoryId = new Map(categories.map((cat) => [cat.slug, cat.id]));
  let created = 0;
  let skipped = 0;
  for (const col of list) {
    if (await prisma.institution.findUnique({ where: { slug: col.slug }, select: { id: true } })) {
      skipped++;
      continue;
    }
    const cs = courses(col);
    await prisma.institution.create({
      data: {
        name: col.name,
        slug: col.slug,
        type: col.type,
        categoryId: categoryId.get(CATEGORY[col.type]) ?? null,
        description: `${col.name} is in ${col.city}, ${col.state}. It is ranked ${col.nirf.rank} in the NIRF 2025 ${CATEGORY_LABEL[col.nirf.category]} rankings.`,
        entranceExams: col.exams,
        admissionProcess: admission(col),
        status: 'APPROVED',
        verified: true,
        locations: { create: { city: col.city, state: col.state, isPrimary: true } },
        courses: { create: cs.map((co) => ({ name: co.name, level: co.level, department: co.department, durationYears: co.durationYears })) },
      },
    });
    created++;
  }
  console.log(`Done: ${created} colleges added, ${skipped} already existed. Total: ${await prisma.institution.count()}`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
