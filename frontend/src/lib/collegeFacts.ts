import type { InstitutionDetail } from '@/types';

// Evergreen, fact-based content for every college page: a highlights table,
// how admission works for this kind of institution, and FAQs. Everything is
// built from our own data or from admission rules that hold for every
// institution of a type (IIT -> JEE Advanced + JoSAA, NLU -> CLAT, ...). No
// fees, cutoffs, packages or dates, which go stale each year.
//
// frontend/middleware.ts inlines a copy of this file (it cannot import local
// modules, see its header). Change both together; collegeFacts.test.ts checks
// they stay identical.

// ---- collegeFacts (shared with middleware.ts) ----

type FactsInstitution = Pick<
  InstitutionDetail,
  'name' | 'slug' | 'type' | 'establishedYear' | 'website' | 'entranceExams' | 'courses' | 'locations' | 'summary' | 'placementStats'
>;

type CutoffRow = InstitutionDetail['admissionCutoffs'][number];

const QUOTA_LABELS: Record<string, string> = {
  AI: 'All India',
  HS: 'Home State',
  OS: 'Other State',
  GO: 'Goa',
  JK: 'Jammu & Kashmir',
  LA: 'Ladakh',
};

// JoSAA cutoffs (those carrying a quota), newest year and its latest round.
function josaaCutoffs(inst: Pick<InstitutionDetail, 'admissionCutoffs'>): { rows: CutoffRow[]; year: number; round: number | null; exam: string } | null {
  const rows = inst.admissionCutoffs.filter((c) => c.quota && c.closingRank);
  if (rows.length === 0) return null;
  const year = Math.max(...rows.map((c) => c.year));
  const ofYear = rows.filter((c) => c.year === year);
  const round = Math.max(...ofYear.map((c) => c.round ?? 0));
  const latest = ofYear.filter((c) => (c.round ?? 0) === round);
  return { rows: latest, year, round: round || null, exam: latest[0].examName };
}

function defaultQuota(rows: CutoffRow[]): string {
  const present = new Set(rows.map((r) => r.quota));
  return ['AI', 'OS', 'HS', 'GO', 'JK', 'LA'].find((q) => present.has(q)) ?? rows[0]?.quota ?? 'AI';
}

// B.Arch and B.Plan seats are allotted on JEE Main Paper 2 ranks, a separate
// list, so they are listed after the B.Tech-style programmes.
function isPaper2Programme(name: string): boolean {
  return /^B.(Arch|Plan) /.test(name);
}

function filterCutoffs(rows: CutoffRow[], category: string, gender: string, quota: string): CutoffRow[] {
  return rows
    .filter((r) => r.category === category && r.gender === gender && r.quota === quota)
    .sort(
      (a, b) =>
        Number(isPaper2Programme(a.course.name)) - Number(isPaper2Programme(b.course.name)) || (a.closingRank ?? 0) - (b.closingRank ?? 0),
    );
}

const TYPE_LABELS: Record<string, string> = {
  IIT: 'Indian Institute of Technology (Institution of National Importance)',
  NIT: 'National Institute of Technology (Institution of National Importance)',
  IIIT: 'Indian Institute of Information Technology',
  PRIVATE_UNIVERSITY: 'Private university',
  STATE_UNIVERSITY: 'Public university',
  DEEMED_UNIVERSITY: 'Deemed university',
  ENGINEERING_COLLEGE: 'Engineering college',
  MANAGEMENT_INSTITUTE: 'Management institute',
  MEDICAL_COLLEGE: 'Medical college',
  LAW_SCHOOL: 'Law school',
  ARTS_SCIENCE_COLLEGE: 'Arts, science and commerce college',
  OTHER: 'Institute',
};

// Our stored type doubles as a listing category (LPU sits under engineering,
// Osmania under arts and science), so read the name before labelling a
// university or a group of colleges as something narrower.
function institutionTypeLabel(type: string, name = ''): string {
  const isUniversityType = /UNIVERSITY/.test(type);
  if (!isUniversityType && !/^faculty of/i.test(name) && /universit|vidyapeeth/i.test(name)) return 'University';
  if (isUniversityType && /group of colleges/i.test(name)) return 'Group of colleges';
  return TYPE_LABELS[type] ?? 'Institute';
}

// Some seed rows hold a placeholder ("University / state-level entrance tests
// and merit") rather than real exam names.
function realEntranceExams(inst: Pick<FactsInstitution, 'entranceExams'>): string[] {
  return inst.entranceExams.filter((e) => !/\/|\bmerit\b|as per/i.test(e));
}

const LEVEL_LABELS: Record<string, string> = { UG: 'undergraduate', PG: 'postgraduate', DOCTORATE: 'doctoral', DIPLOMA: 'diploma' };

function programmeLevels(inst: Pick<FactsInstitution, 'courses'>): string[] {
  const order = ['UG', 'PG', 'DOCTORATE', 'DIPLOMA'];
  const levels = new Set(inst.courses.map((c) => c.level));
  return order.filter((l) => levels.has(l)).map((l) => LEVEL_LABELS[l]);
}

function joinList(items: string[]): string {
  if (items.length <= 1) return items.join('');
  return `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`;
}

// ---- NIRF placement figures ----
type PlacementSection = NonNullable<InstitutionDetail['placementStats']>['sections'][number];

// Which programme length to lead with for each kind of college.
const MAIN_PROGRAMME: Record<string, string[]> = {
  IIT: ['UG 4-year', 'UG 5-year'],
  NIT: ['UG 4-year', 'UG 5-year'],
  IIIT: ['UG 4-year', 'UG 5-year'],
  ENGINEERING_COLLEGE: ['UG 4-year', 'UG 5-year'],
  MANAGEMENT_INSTITUTE: ['PG 2-year'],
  LAW_SCHOOL: ['UG 5-year', 'PG 1-year'],
  ARTS_SCIENCE_COLLEGE: ['UG 3-year', 'PG 2-year'],
  MEDICAL_COLLEGE: ['PG 3-year', 'PG 2-year', 'UG 5-year'],
};

function programmeLabel(programme: string): string {
  const m = /^(UG|PG|PG-Integrated) (\d+)-year$/.exec(programme);
  if (!m) return programme;
  const level = m[1] === 'UG' ? 'undergraduate' : m[1] === 'PG' ? 'postgraduate' : 'integrated';
  return `${m[2]}-year ${level} programmes`;
}

function formatLakh(rupees: number): string {
  const lakh = rupees / 100000;
  return `₹${Number(lakh.toFixed(lakh >= 10 ? 1 : 2))} lakh`;
}

// Programmes with real placements, the college's main one first.
function placementSections(inst: Pick<InstitutionDetail, 'type' | 'placementStats'>): PlacementSection[] {
  const sections = (inst.placementStats?.sections ?? []).filter((s) => s.rows.some((r) => r.placed > 0 && r.medianSalary > 0));
  const size = (s: PlacementSection) => s.rows[s.rows.length - 1]?.graduating ?? 0;
  const largest = Math.max(0, ...sections.map(size));
  // The type's usual programme leads only if it is a real share of the
  // college's graduates (Osmania is filed as arts & science, but its 3-year
  // UG has 55 graduates against 2,105 in 2-year PG).
  const pref = (MAIN_PROGRAMME[inst.type] ?? []).filter((p) => sections.some((s) => s.programme === p && size(s) * 4 >= largest));
  const rank = (s: PlacementSection) => (pref.indexOf(s.programme) < 0 ? 99 : pref.indexOf(s.programme));
  return [...sections].sort((a, b) => rank(a) - rank(b) || size(b) - size(a));
}

// Latest batch of the main programme, for highlights and search snippets.
function placementSummary(inst: Pick<InstitutionDetail, 'type' | 'placementStats'>) {
  const main = placementSections(inst)[0];
  const latest = main ? [...main.rows].reverse().find((r) => r.graduating > 0 && r.medianSalary > 0) : undefined;
  // A median under ₹2 lakh for a whole programme is almost always a reporting
  // slip (Calcutta PG: ₹9.2 lakh, then ₹1 lakh, ₹1.1 lakh); keep it out of
  // headlines. The full table on the Placements tab still shows it.
  if (!main || !latest || !inst.placementStats || latest.medianSalary < 200000) return null;
  return { programme: main.programme, nirfYear: inst.placementStats.year, ...latest };
}

function collegeHighlights(inst: FactsInstitution): { label: string; value: string }[] {
  const loc = inst.locations[0];
  const exams = realEntranceExams(inst);
  const levels = programmeLevels(inst);
  const rows: { label: string; value: string }[] = [];
  if (inst.establishedYear) rows.push({ label: 'Established', value: String(inst.establishedYear) });
  rows.push({ label: 'Type', value: institutionTypeLabel(inst.type, inst.name) });
  if (loc) rows.push({ label: 'Location', value: `${loc.city}, ${loc.state}` });
  if (exams.length > 0) rows.push({ label: 'Entrance exams', value: exams.join(', ') });
  if (inst.courses.length > 0) {
    rows.push({
      label: 'Programmes listed',
      value: `${inst.courses.length} (${levels.join(', ')})`,
    });
  }
  rows.push({
    label: 'Student reviews',
    value:
      inst.summary.reviewCount > 0
        ? `${inst.summary.reviewCount} (${inst.summary.verifiedCount} verified)`
        : 'None yet',
  });
  const placement = placementSummary(inst);
  if (placement) {
    rows.push({
      label: `Median salary (NIRF ${placement.nirfYear})`,
      value: `${formatLakh(placement.medianSalary)} a year, ${programmeLabel(placement.programme)}, ${placement.year} batch`,
    });
  }
  if (inst.website) rows.push({ label: 'Official website', value: inst.website.replace(/^https?:\/\//, '').replace(/\/$/, '') });
  return rows;
}

interface AdmissionGuide {
  intro: string;
  steps: string[];
  note?: string;
}

// Institutes that only run postgraduate medical programmes.
const PG_ONLY_MEDICAL = new Set([
  'postgraduate-institute-of-medical-education-and-research-chandigarh',
  'national-institute-of-mental-health-and-neurosciences',
]);

function admissionGuide(inst: FactsInstitution): AdmissionGuide {
  const exams = realEntranceExams(inst);
  const examLine = exams.length > 0 ? ` ${inst.name} lists: ${exams.join(', ')}.` : '';
  switch (inst.type) {
    case 'IIT':
      return {
        intro: `Undergraduate (B.Tech, BS and B.Arch) admission to ${inst.name} works the same way as at every IIT:`,
        steps: [
          'Pass Class 12 (or equivalent) with physics, chemistry and mathematics, and meet that year\'s IIT eligibility criteria.',
          'Take JEE Main. The top candidates in JEE Main become eligible for JEE Advanced.',
          'Take JEE Advanced. Your JEE Advanced category rank decides which IIT programmes you can get.',
          'Register for JoSAA counselling, fill your choices of institutes and branches in order of preference, and lock them.',
          'Seats are allotted over several rounds. After each allotment you choose freeze, float or slide, pay the seat acceptance fee and upload documents.',
          'Report to the institute for document verification and registration.',
        ],
        note: 'Postgraduate admission is different: M.Tech is mainly through GATE, M.Sc through IIT JAM, MBA (where offered) through CAT, and PhD through the institute\'s own process.',
      };
    case 'NIT':
      return {
        intro: `Undergraduate (B.Tech and B.Arch) admission to ${inst.name} works the same way as at every NIT:`,
        steps: [
          'Pass Class 12 (or equivalent) with the required subjects and marks.',
          'Take JEE Main. NIT seats are allotted on JEE Main ranks.',
          'Register for JoSAA counselling and fill your choices of institutes and branches in order of preference. Half the seats at each NIT are reserved for students from its home state, so your home-state rank matters.',
          'Seats are allotted over several rounds; accept a seat (freeze, float or slide) and pay the seat acceptance fee.',
          'Seats left vacant after JoSAA are filled through CSAB special rounds.',
          'Report to the institute for document verification and registration.',
        ],
        note: 'Postgraduate admission is different: M.Tech mainly through GATE and CCMT counselling, MCA through NIMCET, and PhD through the institute\'s own process.',
      };
    case 'IIIT':
      return {
        intro: `Most IIITs admit B.Tech students exactly like the NITs, but a few run their own admissions.${examLine}`,
        steps: [
          'Pass Class 12 (or equivalent) with the required subjects and marks.',
          'For most IIITs: take JEE Main, then register for JoSAA counselling and fill your choices.',
          'Some IIITs (such as IIIT Hyderabad, IIIT-Delhi and IIIT Bangalore) use their own process or state counselling instead, so check this institute\'s admissions page.',
          'Accept the allotted seat, pay the acceptance fee and complete document verification.',
        ],
      };
    case 'MANAGEMENT_INSTITUTE':
      return {
        intro: `Admission to the flagship MBA or PGDM at a management institute like ${inst.name} usually works like this:${examLine}`,
        steps: [
          'Hold a bachelor\'s degree with the minimum marks the institute asks for. Final-year students can usually apply.',
          'Take an accepted entrance test: CAT for the IIMs, and CAT, XAT, GMAT or other tests for many other institutes.',
          'The institute shortlists candidates using the test score, academic record and, often, work experience and diversity.',
          'Shortlisted candidates take a written ability test, group discussion and/or personal interview.',
          'The final merit list combines these. Accept the offer and pay the acceptance fee by the deadline.',
        ],
        note: 'Some institutes also run five-year integrated programmes after Class 12, or one-year programmes for experienced professionals, with separate admission routes.',
      };
    case 'MEDICAL_COLLEGE':
      if (PG_ONLY_MEDICAL.has(inst.slug)) {
        return {
          intro: `${inst.name} focuses on postgraduate and super-speciality medical training.`,
          steps: [
            'Hold an MBBS (or the relevant qualifying degree) and complete the compulsory internship.',
            'Take INI-CET, the entrance test used by Institutes of National Importance for MD, MS and similar programmes.',
            'Register for the INI-CET counselling, fill your choices and accept an allotted seat.',
            'Report to the institute with your documents.',
          ],
          note: 'Super-speciality, nursing and allied programmes have their own admission routes; check the institute\'s admissions page.',
        };
      }
      return {
        intro: `MBBS admission to ${inst.name} is through NEET (UG), like every medical college in India:`,
        steps: [
          'Pass Class 12 with physics, chemistry, biology and English, with the minimum marks required.',
          'Take NEET (UG) and qualify.',
          'Register for counselling. The Medical Counselling Committee (MCC) fills the All India Quota seats in government colleges and seats at central institutions such as AIIMS; state counselling authorities fill the state-quota seats.',
          'Fill your choices, take part in the allotment rounds and accept a seat.',
          'Report to the college with your documents and pay the fee.',
        ],
        note: 'Postgraduate admission (MD, MS) is through NEET PG, or INI-CET for institutes such as AIIMS and PGIMER.',
      };
    case 'LAW_SCHOOL':
      return {
        intro: `Law admission in India depends on the programme and the type of law school.${examLine}`,
        steps: [
          'For five-year integrated programmes (BA LLB, BBA LLB and similar), pass Class 12; for the three-year LLB, hold a bachelor\'s degree.',
          'Take the accepted entrance test: CLAT for most National Law Universities, AILET for NLU Delhi, and their own tests or CLAT/LSAT scores for many other law schools.',
          'Register for counselling or apply directly, listing your preferred universities and programmes.',
          'Accept the allotted seat, pay the fee and complete document verification.',
        ],
        note: 'LLM admission at the National Law Universities is through CLAT PG.',
      };
    default:
      return {
        intro: `Admission routes at ${inst.name} depend on the programme.${examLine}`,
        steps: [
          'Check the eligibility for your programme on the official website: qualifying exam, subjects and minimum marks.',
          exams.length > 0
            ? `Take the entrance exam used for your programme (${exams.join(', ')}). Some programmes admit on Class 12 or graduation marks instead.`
            : 'Some programmes need an entrance test (national, state or the institution\'s own), while others admit on Class 12 or graduation marks.',
          'Apply directly to the institution or register for the relevant counselling (state counselling is common for government and affiliated colleges).',
          'Seats are offered through a merit list or counselling rounds. Accept the seat, pay the fee and complete document verification.',
        ],
      };
  }
}

function collegeFaqs(inst: FactsInstitution): { q: string; a: string }[] {
  const loc = inst.locations[0];
  const exams = realEntranceExams(inst);
  const faqs: { q: string; a: string }[] = [];
  if (loc) {
    faqs.push({
      q: `Where is ${inst.name} located?`,
      a: `${inst.name} is in ${loc.city}, ${loc.state}.${inst.website ? ` Its official website is ${inst.website.replace(/^https?:\/\//, '').replace(/\/$/, '')}.` : ''}`,
    });
  }
  if (inst.establishedYear) {
    faqs.push({ q: `When was ${inst.name} established?`, a: `${inst.name} was established in ${inst.establishedYear}.` });
  }
  faqs.push({ q: `What type of institution is ${inst.name}?`, a: `${inst.name} is listed on StudentReview as: ${institutionTypeLabel(inst.type, inst.name)}.` });
  if (exams.length > 0) {
    faqs.push({
      q: `Which entrance exams does ${inst.name} accept?`,
      a: `${inst.name} lists ${joinList(exams)}. The exam you need depends on the programme, so check the admissions page for your course.`,
    });
  }
  if (inst.courses.length > 0) {
    const names = inst.courses.slice(0, 5).map((c) => c.name);
    const more = inst.courses.length > 5 ? `, and ${inst.courses.length - 5} more` : '';
    faqs.push({
      q: `What courses does ${inst.name} offer?`,
      a: `Programmes listed on StudentReview include ${joinList(names)}${more}. See the Courses tab for the full list.`,
    });
  }
  const overall = inst.summary.ratings.find((r) => r.category === 'OVERALL');
  faqs.push({
    q: `Is ${inst.name} good?`,
    a:
      inst.summary.reviewCount > 0 && overall
        ? `${inst.summary.reviewCount} student${inst.summary.reviewCount === 1 ? ' has' : 's have'} reviewed ${inst.name} on StudentReview, rating it ${overall.average.toFixed(1)} out of 5 overall. Read their reviews for placements, faculty, hostel and campus life, and compare the branch-wise placement report for your programme.`
        : `No student has reviewed ${inst.name} on StudentReview yet. Whether it is a good choice depends on your programme: check that it is approved by the relevant regulator, read the branch-wise placement report including the median, look at the faculty and the full cost, and ask current students about teaching, hostels and the administration.`,
  });
  faqs.push({
    q: `Are the reviews of ${inst.name} on StudentReview genuine?`,
    a: `Student experience reviews come only from people who have verified that they study or studied at the college, with a college email or ID. Names are never shown, and colleges cannot edit or remove reviews; they can only reply publicly.`,
  });
  return faqs;
}

// ---- end collegeFacts ----

export {
  QUOTA_LABELS,
  admissionGuide,
  collegeFaqs,
  collegeHighlights,
  defaultQuota,
  filterCutoffs,
  formatLakh,
  institutionTypeLabel,
  isPaper2Programme,
  josaaCutoffs,
  placementSections,
  placementSummary,
  programmeLabel,
  realEntranceExams,
};
export type { AdmissionGuide };
