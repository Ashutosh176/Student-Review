// Imports official JoSAA opening/closing ranks (prisma/data/josaa-<year>-round<n>.json,
// fetched from josaa.admissions.nic.in) into admission_cutoffs for the
// IITs, NITs, IIITs and other JoSAA institutes we list.
//
// For each college it matches each JoSAA programme to an existing course by
// name (e.g. "B.Tech in Computer Science and Engineering"), creating the
// course when it is missing, then replaces that college's cutoffs for the
// same exam, year and round. Safe to re-run.
//
// Run: npx tsx scripts/import-josaa-cutoffs.ts [prisma/data/josaa-2025-round6.json]
import fs from 'node:fs';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();
const file = process.argv[2] ?? 'prisma/data/josaa-2025-round6.json';

interface JosaaFile {
  source: string;
  note: string;
  year: number;
  round: number;
  institutions: Record<string, { josaaName: string; exam: string; rows: [string, string, string, string, number, number][] }>;
}

const DEGREES: [RegExp, string][] = [
  [/^Bachelor of Technology$/i, 'B.Tech'],
  [/^B\. ?Tech \/ B\. ?Tech \(Hons\.\)$/i, 'B.Tech'],
  [/^Bachelor and Master of Technology \(Dual Degree\)$/i, 'B.Tech + M.Tech (Dual Degree)'],
  [/^B\.Tech\. \+ M\.Tech\.\/MS \(Dual Degree\)$/i, 'B.Tech + M.Tech/MS (Dual Degree)'],
  [/^Bachelor of Technology and MBA \(Dual Degree\)$/i, 'B.Tech + MBA (Dual Degree)'],
  [/^Integrated B\. Tech\. and M\. Tech\.$/i, 'Integrated B.Tech + M.Tech'],
  [/^Integrated B\. Tech\. and MBA$/i, 'Integrated B.Tech + MBA'],
  [/^Integrated Masters? (of|in) Technology$/i, 'Integrated M.Tech'],
  [/^Bachelor of Architecture$/i, 'B.Arch'],
  [/^Bachelor of Planning$/i, 'B.Plan'],
  [/^Bachelor of Design$/i, 'B.Des'],
  [/^Bachelor of Science$/i, 'BS'],
  [/^Bachelor of Science and Master of Science \(Dual Degree\)$/i, 'BS + MS (Dual Degree)'],
  [/^Bachelor of Science and MBA \(Dual Degree\)$/i, 'BS + MBA (Dual Degree)'],
  [/^Integrated Master of Science$/i, 'Integrated M.Sc'],
  [/^Integrated Bachelor of Science-Master of Science$/i, 'Integrated BS + MS'],
];

// "Computer Science and Engineering (4 Years, Bachelor of Technology)"
//   -> { name: "B.Tech in Computer Science and Engineering", years: 4, department: "Computer Science and Engineering" }
function parseProgram(program: string) {
  const m = /^(.*)\((\d+) Years?, (.*)\)\s*$/.exec(program);
  if (!m) return { name: program.trim(), years: null as number | null, department: null as string | null };
  const department = m[1].trim();
  const degreeText = m[3].trim();
  const abbr = DEGREES.find(([re]) => re.test(degreeText))?.[1] ?? degreeText;
  return { name: `${abbr} in ${department}`, years: Number(m[2]), department };
}

const key = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

async function main() {
  const data = JSON.parse(fs.readFileSync(file, 'utf8')) as JosaaFile;
  const source = `${data.note} Source: ${data.source}`;
  let totalCutoffs = 0;
  let totalNewCourses = 0;

  for (const [slug, inst] of Object.entries(data.institutions)) {
    const institution = await prisma.institution.findUnique({ where: { slug }, select: { id: true, name: true, courses: { select: { id: true, name: true } } } });
    if (!institution) {
      console.log(`SKIP ${slug}: not found`);
      continue;
    }

    const courseIds = new Map(institution.courses.map((c) => [key(c.name), c.id]));
    for (const program of new Set(inst.rows.map((r) => r[0]))) {
      const parsed = parseProgram(program);
      if (courseIds.has(key(parsed.name))) continue;
      const created = await prisma.course.create({
        data: { institutionId: institution.id, name: parsed.name, level: 'UG', department: parsed.department, durationYears: parsed.years },
        select: { id: true },
      });
      courseIds.set(key(parsed.name), created.id);
      totalNewCourses++;
    }

    const rows = inst.rows.map(([program, quota, seatType, gender, opening, closing]) => ({
      institutionId: institution.id,
      courseId: courseIds.get(key(parseProgram(program).name))!,
      examName: inst.exam,
      category: seatType,
      year: data.year,
      round: data.round,
      quota,
      gender,
      openingRank: opening,
      closingRank: closing,
      source,
    }));

    await prisma.$transaction([
      prisma.admissionCutoff.deleteMany({ where: { institutionId: institution.id, examName: inst.exam, year: data.year, round: data.round } }),
      prisma.admissionCutoff.createMany({ data: rows }),
    ]);
    totalCutoffs += rows.length;
    console.log(`${institution.name}: ${rows.length} cutoffs`);
  }
  console.log(`Done: ${totalCutoffs} cutoffs for ${Object.keys(data.institutions).length} colleges, ${totalNewCourses} new courses.`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
