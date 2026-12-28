import { isbot } from 'isbot';
import { next } from '@vercel/edge';
import type { InstitutionDetail, PublicReview } from './src/types';

// Bot-aware prerendering: crawlers that don't execute JavaScript (Bing,
// nearly every social-share unfurler, AI answer engines) only ever see this
// app's static index.html, identical for every URL — no per-page title,
// description, canonical, structured data, or review content. Googlebot
// eventually renders the JS and sees the real per-page <Helmet> output (see
// CollegeLayout.tsx etc.), but on a delayed second pass, which is a weaker
// signal than content present in the initial HTML.
//
// This middleware only ever changes what BOTS see; real visitors (anything
// that doesn't match `isbot`) fall through to `next()` completely untouched
// — the existing SPA is not modified in any way for them. Serving different
// (but equivalent, data-accurate) HTML to crawlers vs. browsers is Google's
// own long-documented "dynamic rendering" pattern for JS-heavy sites, not
// cloaking — cloaking is showing DIFFERENT content to game rankings; this
// shows the SAME content, just pre-rendered from the same API data.
//
// EVERYTHING below is inlined into this one file on purpose, duplicating
// src/lib/seo/* (which the React pages' <Helmet> use) rather than importing
// it: Vercel's zero-config middleware for a non-Next.js project transpiles
// only this entry file — it does NOT bundle local relative imports elsewhere
// in the project, so `import { x } from './src/lib/seo/...'` deploys fine
// but throws ERR_MODULE_NOT_FOUND at request time (learned the hard way —
// this took production down twice). Type-only imports (`import type`) are
// fine, since TypeScript erases them entirely at compile time; only VALUE
// imports (functions, constants) from local files are the problem. If you
// change the SEO copy in src/lib/seo/*, mirror the change here too.

export const config = {
  matcher: ['/', '/colleges', '/rankings', '/rankings/:metric', '/college/:slug', '/college/:slug/:tab', '/guides', '/guides/:slug'],
};

const API_BASE = process.env.VITE_API_BASE_URL?.startsWith('http')
  ? process.env.VITE_API_BASE_URL
  : 'https://api.studentreview.in/api';

// ---- src/lib/seo/renderBotHtml.ts (inlined, see file header comment) ----

function escapeHtml(input: string): string {
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

interface BotHeadTags {
  title: string;
  description: string;
  canonical: string;
  ogTitle?: string;
  ogDescription?: string;
  structuredData?: unknown;
}

function injectHead(html: string, tags: BotHeadTags): string {
  const title = escapeHtml(tags.title);
  const description = escapeHtml(tags.description);
  const ogTitle = escapeHtml(tags.ogTitle ?? tags.title);
  const ogDescription = escapeHtml(tags.ogDescription ?? tags.description);

  const inserted = [
    `<meta name="description" content="${description}">`,
    `<link rel="canonical" href="${escapeHtml(tags.canonical)}">`,
    `<meta property="og:title" content="${ogTitle}">`,
    `<meta property="og:description" content="${ogDescription}">`,
    `<meta property="og:url" content="${escapeHtml(tags.canonical)}">`,
    tags.structuredData ? `<script type="application/ld+json">${JSON.stringify(tags.structuredData)}</script>` : '',
  ]
    .filter(Boolean)
    .join('\n    ');

  return html.replace(/<title>.*?<\/title>/s, `<title>${title}</title>\n    ${inserted}`);
}

function injectRootContent(html: string, contentHtml: string): string {
  return html.replace('<div id="root"></div>', `<div id="root">${contentHtml}</div>`);
}

// ---- src/lib/seo/collegeSeo.ts (inlined) ----

type CollegeTab = 'overview' | 'reviews' | 'placements' | 'admissions' | 'courses' | 'jobs' | 'questions';

function overallRating(inst: InstitutionDetail) {
  return inst.summary.ratings.find((r) => r.category === 'OVERALL');
}

// Short names people actually type ("IIT Bombay student review"). Exact map
// for one-offs, plus prefix families that cover the IITs/NITs/IIMs/etc.
const EXACT_SHORT_NAMES: Record<string, string> = {
  'indian-institute-of-science': 'IISc',
  'birla-institute-of-technology-and-science-pilani': 'BITS Pilani',
  'vellore-institute-of-technology': 'VIT',
  'jawaharlal-nehru-university': 'JNU',
  'banaras-hindu-university': 'BHU',
  'university-of-delhi': 'DU',
  'aligarh-muslim-university': 'AMU',
  'delhi-technological-university': 'DTU',
  'netaji-subhas-university-of-technology': 'NSUT',
  'lovely-professional-university': 'LPU',
  'kalinga-institute-of-industrial-technology': 'KIIT',
  'shri-ram-college-of-commerce': 'SRCC',
  'lady-shri-ram-college-for-women': 'LSR',
  'indian-school-of-business': 'ISB',
  'tata-institute-of-social-sciences': 'TISS',
  'christian-medical-college-vellore': 'CMC Vellore',
  'srm-institute-of-science-and-technology': 'SRM',
  'postgraduate-institute-of-medical-education-and-research-chandigarh': 'PGIMER Chandigarh',
  'national-institute-of-mental-health-and-neurosciences': 'NIMHANS',
  'indian-institute-of-foreign-trade': 'IIFT',
  'management-development-institute-gurgaon': 'MDI Gurgaon',
};
const SHORT_NAME_FAMILIES: [RegExp, string][] = [
  [/^Indian Institute of Technology\s+/, 'IIT '],
  [/^(?:.*\s)?National Institute of Technology,?\s+/, 'NIT '],
  [/^Indian Institute of Management\s+/, 'IIM '],
  [/^Indian Institute of Information Technology,?\s+/, 'IIIT '],
  [/^International Institute of Information Technology,?\s+/, 'IIIT '],
  [/^All India Institute of Medical Sciences,?\s+/, 'AIIMS '],
  [/^National Law University,?\s+/, 'NLU '],
];

function collegeShortName(inst: { name: string; slug: string }): string | null {
  const exact = EXACT_SHORT_NAMES[inst.slug];
  if (exact) return exact;
  for (const [re, prefix] of SHORT_NAME_FAMILIES) {
    if (re.test(inst.name)) return inst.name.replace(re, prefix).trim();
  }
  return null;
}

// "IIT Bombay" when we know it, else the full name — the leading words of the title.
function collegeSearchName(inst: { name: string; slug: string }): string {
  return collegeShortName(inst) ?? inst.name;
}

function overviewDescription(inst: InstitutionDetail, reviewCount: string, overall: ReturnType<typeof overallRating>): string {
  const short = collegeShortName(inst);
  const who = short ? `${inst.name} (${short})` : inst.name;
  if (inst.summary.reviewCount > 0) {
    return `${reviewCount} student reviews of ${who}${overall ? ` — rated ${overall.average.toFixed(1)}/5` : ''}. Placements, faculty, hostel and campus life from real students.`;
  }
  // No reviews yet: lead with what the page does have, so people searching
  // the college's name have a reason to click (Search Console: "miranda
  // house" got 836 impressions and 0 clicks with the reviews-first snippet).
  // Search Console, 26 Nov-2 Dec: "osmania university" 1,744 impressions,
  // 3 clicks with "3 courses, admission process and entrance exams
  // (University / state-level entrance tests and merit)". Lead with real
  // facts (founding year, JoSAA cutoffs, real exams) instead of a course
  // count and placeholder exam text.
  const city = inst.locations[0]?.city;
  const where = city && !inst.name.toLowerCase().includes(city.toLowerCase()) ? `, ${city}` : '';
  const est = inst.establishedYear ? ` (est. ${inst.establishedYear})` : '';
  const exams = realEntranceExams(inst).slice(0, 3);
  const josaaYear = inst.admissionCutoffs.filter((c) => c.quota).reduce((y, c) => Math.max(y, c.year), 0);
  const lead = josaaYear ? `JoSAA ${josaaYear} cutoffs, admission` : 'Admission process';
  // Brand searches ("osmania university", 19k impressions, 6 clicks in 28
  // days) need a reason to pick us over the official site: lead with the
  // official placement numbers when we have them.
  const nirf = placementSummary(inst);
  if (nirf) {
    return `${who}${where}${est}: ${nirf.placed.toLocaleString('en-IN')} of ${nirf.graduating.toLocaleString('en-IN')} ${nirf.programme.startsWith('UG') ? 'UG' : 'PG'} graduates placed (${nirf.year}), median salary ${formatLakh(nirf.medianSalary)} as per NIRF ${nirf.nirfYear}. ${lead}${exams.length ? ` (${exams.join(', ')})` : ''}, courses and FAQs.`;
  }
  return `${who}${where}${est}. ${lead}${exams.length ? ` (${exams.join(', ')})` : ''}, courses, key facts and FAQs. Read anonymous reviews from verified students, or be the first to review it.`;
}

// A sub-tab with nothing on it yet (no reviews, courses, cutoffs or
// questions) is a near-empty page. Its canonical points at the college's
// main page so search engines fold it in there instead of crawling hundreds
// of thin pages. backend/src/routes/sitemap.routes.ts applies the same rule.
function collegeTabHasContent(inst: InstitutionDetail, tab: CollegeTab, questionCount?: number): boolean {
  switch (tab) {
    case 'reviews':
      return inst.summary.reviewCount > 0;
    case 'placements':
      return inst.summary.reviewCount > 0 || placementSummary(inst) !== null;
    case 'courses':
      return inst.courses.length > 0;
    case 'admissions':
      return inst.admissionCutoffs.length > 0 || Boolean(inst.admissionProcess);
    case 'questions':
      return (questionCount ?? 0) > 0;
    default:
      return true;
  }
}

function collegeSeoMeta(inst: InstitutionDetail, tab: CollegeTab, questionCount?: number): { title: string; description: string; path: string } {
  const meta = tabSeoMeta(inst, tab);
  return collegeTabHasContent(inst, tab, questionCount) ? meta : { ...meta, path: `/college/${inst.slug}` };
}

function tabSeoMeta(inst: InstitutionDetail, tab: CollegeTab): { title: string; description: string; path: string } {
  const overall = overallRating(inst);
  const reviewCount = inst.summary.reviewCount.toLocaleString('en-IN');
  const base = `/college/${inst.slug}`;

  switch (tab) {
    case 'reviews':
      return {
        title: `${collegeSearchName(inst)} Reviews — Student Experiences & Ratings — StudentReview`,
        description: `Read ${reviewCount} verified student reviews of ${inst.name} — placements, faculty, hostel, campus life and admission experiences, straight from real students.`,
        path: `${base}/reviews`,
      };
    case 'placements': {
      const placement = inst.summary.ratings.find((r) => r.category === 'PLACEMENT');
      const nirf = placementSummary(inst);
      if (nirf) {
        return {
          title: `${collegeSearchName(inst)} Placements: Median Salary ${formatLakh(nirf.medianSalary)} (NIRF ${nirf.nirfYear}) — StudentReview`,
          description: `Official NIRF ${nirf.nirfYear} figures for ${inst.name}: ${nirf.placed.toLocaleString('en-IN')} of ${nirf.graduating.toLocaleString('en-IN')} graduates of the ${nirf.year} batch (${programmeLabel(nirf.programme)}) placed, median salary ${formatLakh(nirf.medianSalary)} a year.`,
          path: `${base}/placements`,
        };
      }
      return {
        title: `${inst.name} Placements — Student Reviews & Ratings — StudentReview`,
        description: `How students rate placements at ${inst.name}${placement ? ` — ${placement.average.toFixed(1)}/5 based on ${placement.count} reviews` : ''}. Read real placement experiences before you apply.`,
        path: `${base}/placements`,
      };
    }
    case 'admissions': {
      const josaaYear = inst.admissionCutoffs.filter((c) => c.quota).reduce((y, c) => Math.max(y, c.year), 0);
      return josaaYear
        ? {
            title: `${collegeSearchName(inst)} Cutoff ${josaaYear}: JoSAA Closing Ranks & Admission — StudentReview`,
            description: `Official JoSAA ${josaaYear} opening and closing ranks for every programme at ${inst.name}, by category, quota and gender, plus how admission works.`,
            path: `${base}/admissions`,
          }
        : {
            title: `${inst.name} Admissions — Process, Cutoffs & Fees — StudentReview`,
            description: `Admission process, entrance exams, course fees and cutoff ranks for ${inst.name}, plus real applicant experiences from StudentReview.`,
            path: `${base}/admissions`,
          };
    }
    case 'courses':
      return {
        title: `${inst.name} Courses & Programs — StudentReview`,
        description: `Courses, programs and duration offered at ${inst.name}, with student reviews and ratings for each.`,
        path: `${base}/courses`,
      };
    case 'jobs':
      return {
        title: `Jobs & Internships at ${inst.name} — StudentReview`,
        description: `Open jobs and internship listings posted by ${inst.name} on StudentReview.`,
        path: `${base}/jobs`,
      };
    case 'questions':
      return {
        title: `${inst.name} Questions & Answers — Ask Current Students — StudentReview`,
        description: `Questions and answers about ${inst.name}, answered by current students and alumni on StudentReview.`,
        path: `${base}/questions`,
      };
    case 'overview':
    default:
      const nirfOverview = placementSummary(inst);
      const median = nirfOverview ? ` (${formatLakh(nirfOverview.medianSalary).replace('lakh', 'Lakh')} Median)` : '';
      return {
        title:
          inst.summary.reviewCount > 0
            ? `${collegeSearchName(inst)} Student Reviews, Ratings & Placements${median} — StudentReview`
            : nirfOverview
              ? `${collegeSearchName(inst)}: Placements${median}, Admission & Reviews — StudentReview`
              : `${collegeSearchName(inst)}: Courses, Admission & Student Reviews — StudentReview`,
        description: overviewDescription(inst, reviewCount, overall),
        path: base,
      };
  }
}

function collegeStructuredData(inst: InstitutionDetail, origin: string) {
  const overall = overallRating(inst);
  const location = inst.locations[0];
  const canonicalUrl = `${origin}/college/${inst.slug}`;

  return [
    {
      '@context': 'https://schema.org',
      '@type': 'CollegeOrUniversity',
      name: inst.name,
      url: canonicalUrl,
      ...(inst.website ? { sameAs: [inst.website] } : {}),
      ...(location ? { address: { '@type': 'PostalAddress', addressLocality: location.city, addressRegion: location.state, addressCountry: location.country ?? 'IN' } } : {}),
      ...(overall && inst.summary.reviewCount > 0
        ? {
            aggregateRating: {
              '@type': 'AggregateRating',
              ratingValue: overall.average.toFixed(1),
              reviewCount: inst.summary.reviewCount,
              bestRating: '5',
              worstRating: '1',
            },
          }
        : {}),
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Colleges', item: `${origin}/colleges` },
        { '@type': 'ListItem', position: 2, name: inst.name, item: canonicalUrl },
      ],
    },
  ];
}

// ---- src/lib/collegeFacts.ts (inlined; collegeFacts.test.ts keeps them identical) ----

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

// ---- src/lib/seo/collegeContent.ts (inlined) ----

// Labelled exactly as on the page: team-written, never presented as a review.
function editorialOverviewHtml(inst: InstitutionDetail): string {
  if (!inst.editorialOverview) return '';
  const paragraphs = inst.editorialOverview
    .split(/\n{2,}/)
    .map((p) => `<p>${escapeHtml(p)}</p>`)
    .join('');
  return `<h2>Editor's overview</h2>${paragraphs}<p><em>Written by the StudentReview team from publicly available information. Not a student review.</em></p>`;
}

function highlightsHtml(inst: InstitutionDetail): string {
  const rows = collegeHighlights(inst)
    .map((h) => `<tr><th scope="row">${escapeHtml(h.label)}</th><td>${escapeHtml(h.value)}</td></tr>`)
    .join('');
  return `<h2>${escapeHtml(inst.name)} highlights</h2><table>${rows}</table>`;
}

function admissionGuideHtml(inst: InstitutionDetail): string {
  const g = admissionGuide(inst);
  const steps = g.steps.map((s) => `<li>${escapeHtml(s)}</li>`).join('');
  return `<h2>How admission works at ${escapeHtml(inst.name)}</h2><p>${escapeHtml(g.intro)}</p><ol>${steps}</ol>${g.note ? `<p>${escapeHtml(g.note)}</p>` : ''}`;
}

function cutoffsHtml(inst: InstitutionDetail): string {
  const j = josaaCutoffs(inst);
  if (!j) return '';
  const quota = defaultQuota(j.rows);
  const rows = filterCutoffs(j.rows, 'OPEN', 'Gender-Neutral', quota)
    .map((c) => `<tr><td>${escapeHtml(c.course.name)}${isPaper2Programme(c.course.name) ? ' (JEE Main Paper 2 rank)' : ''}</td><td>${c.openingRank ?? ''}</td><td>${c.closingRank ?? ''}</td></tr>`)
    .join('');
  if (!rows) return '';
  return `<h2>${escapeHtml(inst.name)} cutoff ${j.year}: JoSAA closing ranks</h2>
    <p>${escapeHtml(j.exam)} ranks, JoSAA ${j.year}${j.round ? ` round ${j.round}` : ''}, OPEN category, gender-neutral, ${escapeHtml(QUOTA_LABELS[quota] ?? quota)} quota. Other categories, quotas and female-only seats are on the page.</p>
    <table><tr><th>Programme</th><th>Opening rank</th><th>Closing rank</th></tr>${rows}</table>
    <p>Source: Joint Seat Allocation Authority (JoSAA), josaa.admissions.nic.in.</p>`;
}

function placementsHtml(inst: InstitutionDetail): string {
  const sections = placementSections(inst);
  if (!sections.length || !inst.placementStats) return '';
  const tables = sections
    .map(
      (s) => `<h3>${escapeHtml(programmeLabel(s.programme))}</h3>
    <table><tr><th>Graduating batch</th><th>Graduated</th><th>Placed</th><th>Median salary</th><th>Higher studies</th></tr>${s.rows
      .map((r) => `<tr><td>${r.year}</td><td>${r.graduating}</td><td>${r.placed}</td><td>${r.medianSalary ? formatLakh(r.medianSalary) : ''}</td><td>${r.higherStudies}</td></tr>`)
      .join('')}</table>`,
    )
    .join('');
  return `<h2>${escapeHtml(inst.name)} placements: NIRF ${inst.placementStats.year} data</h2>
    <p>Placement figures for the last three graduating batches, as reported by ${escapeHtml(inst.name)} to the National Institutional Ranking Framework (NIRF). "Placed" does not include students who went on to higher studies.</p>
    ${tables}
    <p>Source: NIRF India Rankings ${inst.placementStats.year}, institution data (${escapeHtml(inst.placementStats.nirfId)}).</p>
    <p>Read more: <a href="/guides/how-to-check-college-placement-claims">How to read a college's real placement record</a> · <a href="/guides/highest-median-salary-colleges-india">Colleges ranked by NIRF median salary</a></p>`;
}

function faqsHtml(inst: InstitutionDetail): string {
  const items = collegeFaqs(inst)
    .map((f) => `<h3>${escapeHtml(f.q)}</h3><p>${escapeHtml(f.a)}</p>`)
    .join('');
  return `<h2>Frequently asked questions about ${escapeHtml(inst.name)}</h2>${items}`;
}

function faqStructuredData(inst: InstitutionDetail) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: collegeFaqs(inst).map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
  };
}

function collegeContentHtml(inst: InstitutionDetail, reviews: PublicReview[], tab: CollegeTab = 'overview'): string {
  const overall = overallRating(inst);
  const location = inst.locations[0];

  const reviewsHtml = reviews
    .filter((r) => r.body)
    .map((r) => {
      const rating = r.ratings.find((x) => x.category === 'OVERALL')?.value;
      return `<article>
        <h3>${escapeHtml(r.title ?? `${r.relationship.replace('_', ' ').toLowerCase()} review`)}</h3>
        ${rating ? `<p>Rating: ${rating}/5</p>` : ''}
        <p>${escapeHtml(r.body ?? '')}</p>
      </article>`;
    })
    .join('\n');

  return `
    <h1>${escapeHtml(inst.name)}${collegeShortName(inst) ? ` (${escapeHtml(collegeShortName(inst) ?? '')})` : ''} — Student Reviews & Ratings</h1>
    ${location ? `<p>${escapeHtml(location.city)}, ${escapeHtml(location.state)}</p>` : ''}
    ${inst.description && !(inst.editorialOverview && /is a well-known institution located in/i.test(inst.description)) ? `<p>${escapeHtml(inst.description)}</p>` : ''}
    ${editorialOverviewHtml(inst)}
    ${highlightsHtml(inst)}
    ${tab === 'admissions' ? cutoffsHtml(inst) + admissionGuideHtml(inst) : ''}
    ${tab === 'placements' ? placementsHtml(inst) : ''}
    <p>${overall ? `Rated ${overall.average.toFixed(1)}/5` : 'Not yet rated'} based on ${inst.summary.reviewCount.toLocaleString('en-IN')} student reviews (${inst.summary.verifiedCount.toLocaleString('en-IN')} verified).</p>
    <h2>Student Reviews</h2>
    ${reviewsHtml || '<p>No reviews yet — be the first to share your experience.</p>'}
    ${tab === 'overview' ? faqsHtml(inst) : ''}
  `;
}

// ---- src/lib/seo/siteSeo.ts (inlined) ----

const homeSeo = {
  title: 'College Reviews by Verified Students — StudentReview.in',
  description:
    'Honest, anonymous reviews of Indian colleges from verified students: placements, faculty, hostel and admissions at IITs, NITs, IIMs, medical, law and other colleges.',
};

// ---- src/lib/homeContent.ts (inlined; homeContent.test.ts keeps them identical) ----

// ---- homeContent (shared with middleware.ts) ----

const HOME_COLLEGE_TYPES: { type: string; label: string; blurb: string; icon: string }[] = [
  { type: 'IIT', label: 'IITs', blurb: 'Indian Institutes of Technology', icon: '⚙️' },
  { type: 'NIT', label: 'NITs', blurb: 'National Institutes of Technology', icon: '🏛️' },
  { type: 'IIIT', label: 'IIITs', blurb: 'Institutes of Information Technology', icon: '💻' },
  { type: 'ENGINEERING_COLLEGE', label: 'Engineering colleges', blurb: 'Private, state and autonomous', icon: '🛠️' },
  { type: 'MANAGEMENT_INSTITUTE', label: 'MBA colleges', blurb: 'IIMs and business schools', icon: '📊' },
  { type: 'MEDICAL_COLLEGE', label: 'Medical colleges', blurb: 'AIIMS and MBBS colleges', icon: '🩺' },
  { type: 'LAW_SCHOOL', label: 'Law colleges', blurb: 'National Law Universities and more', icon: '⚖️' },
  { type: 'STATE_UNIVERSITY', label: 'Public universities', blurb: 'Central and state universities', icon: '🎓' },
  { type: 'PRIVATE_UNIVERSITY', label: 'Private universities', blurb: 'Private and deemed universities', icon: '🏫' },
  { type: 'ARTS_SCIENCE_COLLEGE', label: 'Arts, science and commerce', blurb: 'DU colleges and more', icon: '📚' },
];

const HOME_POPULAR_COLLEGES: { slug: string; name: string }[] = [
  { slug: 'indian-institute-of-technology-bombay', name: 'IIT Bombay' },
  { slug: 'indian-institute-of-technology-delhi', name: 'IIT Delhi' },
  { slug: 'indian-institute-of-technology-madras', name: 'IIT Madras' },
  { slug: 'national-institute-of-technology-tiruchirappalli', name: 'NIT Trichy' },
  { slug: 'international-institute-of-information-technology-hyderabad', name: 'IIIT Hyderabad' },
  { slug: 'birla-institute-of-technology-and-science-pilani', name: 'BITS Pilani' },
  { slug: 'delhi-technological-university', name: 'DTU' },
  { slug: 'vellore-institute-of-technology', name: 'VIT Vellore' },
  { slug: 'indian-institute-of-management-ahmedabad', name: 'IIM Ahmedabad' },
  { slug: 'all-india-institute-of-medical-sciences-delhi', name: 'AIIMS Delhi' },
  { slug: 'national-law-school-of-india-university', name: 'NLSIU Bengaluru' },
  { slug: 'university-of-delhi', name: 'University of Delhi' },
  { slug: 'miranda-house', name: 'Miranda House' },
  { slug: 'shri-ram-college-of-commerce', name: 'SRCC' },
  { slug: 'jadavpur-university', name: 'Jadavpur University' },
  { slug: 'anna-university', name: 'Anna University' },
  { slug: 'osmania-university', name: 'Osmania University' },
  { slug: 'manipal-academy-of-higher-education', name: 'Manipal (MAHE)' },
  { slug: 'lovely-professional-university', name: 'LPU' },
  { slug: 'chandigarh-university', name: 'Chandigarh University' },
];

// "Preparing for an exam?" shortcuts: each entrance exam to the colleges it
// leads to and the most useful guide.
const HOME_EXAMS: { exam: string; detail: string; links: { label: string; to: string }[] }[] = [
  {
    exam: 'JEE Main & Advanced',
    detail: 'B.Tech, B.Arch',
    links: [
      { label: 'IITs', to: '/colleges?type=IIT' },
      { label: 'NITs', to: '/colleges?type=NIT' },
      { label: 'IIITs', to: '/colleges?type=IIIT' },
      { label: 'JoSAA guide', to: '/guides/josaa-counselling-explained' },
    ],
  },
  {
    exam: 'NEET (UG)',
    detail: 'MBBS',
    links: [{ label: 'Medical colleges', to: '/colleges?type=MEDICAL_COLLEGE' }],
  },
  {
    exam: 'CAT',
    detail: 'MBA, PGDM',
    links: [{ label: 'MBA colleges', to: '/colleges?type=MANAGEMENT_INSTITUTE' }],
  },
  {
    exam: 'CLAT',
    detail: 'BA LLB, LLM',
    links: [{ label: 'Law colleges', to: '/colleges?type=LAW_SCHOOL' }],
  },
  {
    exam: 'CUET (UG)',
    detail: 'BA, B.Sc, B.Com',
    links: [
      { label: 'Arts, science & commerce', to: '/colleges?type=ARTS_SCIENCE_COLLEGE' },
      { label: 'Universities', to: '/colleges?type=STATE_UNIVERSITY' },
    ],
  },
];

const HOME_FAQS: { q: string; a: string }[] = [
  {
    q: 'What is StudentReview.in?',
    a: 'StudentReview.in is an independent website where students review Indian colleges and universities: placements, faculty, infrastructure, hostel, administration and campus life. Applicants and parents use it to hear from people who actually study there before choosing a college.',
  },
  {
    q: 'Are the college reviews genuine?',
    a: 'Student experience reviews can only be written after verifying that you study or studied at the college, with an official college email or a college ID that our team checks by hand. Every review is also screened by our moderation before it is published.',
  },
  {
    q: 'Is my review anonymous?',
    a: 'Yes. Your name, email and ID are never shown with your review, not even to the college. Reviews show only whether you are a verified student or alumnus, and a batch year once a college has enough reviews that it cannot identify you.',
  },
  {
    q: 'Can colleges edit or delete reviews?',
    a: 'No. Colleges cannot edit, hide or remove reviews, and they cannot pay to change ratings. A college that claims its profile can only reply publicly to reviews and answer questions.',
  },
  {
    q: 'Is StudentReview free?',
    a: 'Yes. Reading reviews, writing reviews and asking questions are free for students and parents.',
  },
  {
    q: 'Can I review a college I applied to but did not join?',
    a: 'Yes. Admission-experience reviews are open to anyone who applied, whether you were admitted or not, and need no verification. They describe the counselling, interview and admission process rather than life as a student.',
  },
];

const HOME_VIDEO = {
  src: '/video/how-studentreview-works.mp4',
  poster: '/video/how-studentreview-works-poster.jpg',
  name: 'How StudentReview.in works',
  description:
    'A 20-second introduction to StudentReview.in: verified students review their colleges anonymously, and no college can edit or remove a review.',
  uploadDate: '2026-11-30',
  duration: 'PT21S',
};

function homeVideoStructuredData(origin: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'VideoObject',
    name: HOME_VIDEO.name,
    description: HOME_VIDEO.description,
    thumbnailUrl: `${origin}${HOME_VIDEO.poster}`,
    contentUrl: `${origin}${HOME_VIDEO.src}`,
    uploadDate: HOME_VIDEO.uploadDate,
    duration: HOME_VIDEO.duration,
  };
}

// ---- end homeContent ----

function homeContentHtml(guides: { slug: string; title: string; description: string }[]): string {
  const types = HOME_COLLEGE_TYPES.map((t) => `<li><a href="/colleges?type=${t.type}">${escapeHtml(t.label)}</a>: ${escapeHtml(t.blurb)}</li>`).join('');
  const popular = HOME_POPULAR_COLLEGES.map((c) => `<li><a href="/college/${c.slug}">${escapeHtml(c.name)} reviews</a></li>`).join('');
  const guideItems = guides.map((g) => `<li><a href="/guides/${g.slug}">${escapeHtml(g.title)}</a>: ${escapeHtml(g.description)}</li>`).join('');
  const faqs = HOME_FAQS.map((f) => `<h3>${escapeHtml(f.q)}</h3><p>${escapeHtml(f.a)}</p>`).join('');
  return `
    <h1>College reviews by verified students</h1>
    <p>Honest, anonymous reviews of Indian colleges and universities from verified students: placements, faculty, infrastructure, hostel, administration and admissions.</p>
    <h2>See how StudentReview works in 20 seconds</h2>
    <video src="${HOME_VIDEO.src}" poster="${HOME_VIDEO.poster}" controls preload="none"></video>
    <p>${escapeHtml(HOME_VIDEO.description)}</p>
    <h2>Explore college reviews by type</h2><ul>${types}</ul>
    <h2>Preparing for an entrance exam?</h2><ul>${HOME_EXAMS.map((e) => `<li>${escapeHtml(e.exam)} (${escapeHtml(e.detail)}): ${e.links.map((l) => `<a href="${l.to}">${escapeHtml(l.label)}</a>`).join(', ')}</li>`).join('')}</ul>
    <h2>Popular colleges</h2><ul>${popular}</ul><p><a href="/colleges">All colleges</a></p>
    ${guideItems ? `<h2>Guides for choosing a college</h2><ul>${guideItems}</ul>` : ''}
    <h2>Frequently asked questions</h2>${faqs}
  `;
}

function homeFaqStructuredData() {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: HOME_FAQS.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
  };
}

function homeStructuredData(origin: string) {
  return [
    {
      '@context': 'https://schema.org',
      '@type': 'Organization',
      name: 'StudentReview',
      url: origin,
      logo: `${origin}/logo.svg`,
      sameAs: ['https://www.instagram.com/studentreview.india', 'https://www.linkedin.com/company/studentreview-in'],
    },
    {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: 'StudentReview',
      url: origin,
      potentialAction: {
        '@type': 'SearchAction',
        target: `${origin}/search?q={search_term_string}`,
        'query-input': 'required name=search_term_string',
      },
    },
  ];
}

const collegesListingSeo = {
  title: 'College Reviews — Browse All Colleges & Universities — StudentReview',
  description:
    'Browse student reviews and ratings for colleges and universities across India. Compare placements, faculty, hostel life and more before you choose.',
};

const RANKING_TABS: { slug: string; label: string }[] = [
  { slug: '', label: 'Top Rated' },
  { slug: 'placements', label: 'Best Placement' },
  { slug: 'faculty', label: 'Best Faculty' },
  { slug: 'campus-life', label: 'Best Campus Life' },
  { slug: 'value-for-money', label: 'Best Value for Money' },
  { slug: 'most-reviewed', label: 'Most Reviewed' },
  { slug: 'trending', label: 'Trending' },
];

function rankingSeo(label: string) {
  return {
    title: `${label} Colleges in India — Rankings & Reviews — StudentReview`,
    description: `${label} colleges in India, ranked from verified student reviews. See which institutions students rate highest for ${label.toLowerCase()}.`,
  };
}

// ---- guides: src/lib/seo/siteSeo.ts guide helpers (inlined) ----

type GuideBlock = { type: 'h2' | 'p'; text: string } | { type: 'ul' | 'ol'; items: string[] };
interface GuideSummary {
  slug: string;
  title: string;
  description: string;
  updatedAt: string;
}
interface Guide extends GuideSummary {
  blocks: GuideBlock[];
  relatedColleges: { slug: string; name: string; city: string | null }[];
}

const guidesIndexSeo = {
  title: 'College Admission Guides for Indian Students — StudentReview',
  description:
    'Practical guides to choosing a college in India: IIT vs NIT vs IIIT, engineering branches, NIRF, JoSAA, placement claims and spotting fake reviews.',
};

function guideStructuredData(guide: GuideSummary, origin: string) {
  const url = `${origin}/guides/${guide.slug}`;
  return [
    {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: guide.title,
      description: guide.description,
      dateModified: guide.updatedAt,
      mainEntityOfPage: url,
      author: { '@type': 'Organization', name: 'StudentReview', url: origin },
      publisher: { '@type': 'Organization', name: 'StudentReview', logo: { '@type': 'ImageObject', url: `${origin}/logo.svg` } },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Guides', item: `${origin}/guides` },
        { '@type': 'ListItem', position: 2, name: guide.title, item: url },
      ],
    },
  ];
}

function guideBlockHtml(block: GuideBlock): string {
  if ('text' in block) return block.type === 'h2' ? `<h2>${escapeHtml(block.text)}</h2>` : `<p>${escapeHtml(block.text)}</p>`;
  const tag = block.type;
  return `<${tag}>${block.items.map((i) => `<li>${escapeHtml(i)}</li>`).join('')}</${tag}>`;
}

function guideContentHtml(guide: Guide): string {
  const related = guide.relatedColleges.length
    ? `<h2>Read what students say</h2><ul>${guide.relatedColleges
        .map((c) => `<li><a href="/college/${escapeHtml(c.slug)}">${escapeHtml(c.name)}</a></li>`)
        .join('')}</ul>`
    : '';
  return `
    <p><a href="/guides">Guides</a></p>
    <h1>${escapeHtml(guide.title)}</h1>
    <p>By the StudentReview team. Updated ${escapeHtml(guide.updatedAt)}.</p>
    ${guide.blocks.map(guideBlockHtml).join('\n')}
    ${related}
  `;
}

function guidesIndexContentHtml(guides: GuideSummary[]): string {
  return `
    <h1>Guides</h1>
    <ul>${guides.map((g) => `<li><a href="/guides/${escapeHtml(g.slug)}">${escapeHtml(g.title)}</a> — ${escapeHtml(g.description)}</li>`).join('')}</ul>
  `;
}

// ---- route handlers ----

const COLLEGE_TABS: CollegeTab[] = ['overview', 'reviews', 'placements', 'admissions', 'courses', 'jobs', 'questions'];

async function fetchIndexHtml(request: Request): Promise<string> {
  const res = await fetch(new URL('/index.html', request.url));
  return res.text();
}

function botResponse(html: string): Response {
  return new Response(html, {
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      // Bots re-crawl on their own schedule; caching at Vercel's CDN avoids
      // re-fetching institution data from the backend on every single hit.
      'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400',
      'X-Robots-Tag': 'all',
    },
  });
}

async function handleCollege(request: Request, origin: string, slug: string, tabPath?: string): Promise<Response | undefined> {
  const tab: CollegeTab = (['reviews', 'placements', 'admissions', 'courses', 'jobs', 'questions'].find((t) => t === tabPath) as CollegeTab) ?? 'overview';
  if (tabPath && !COLLEGE_TABS.includes(tab)) return undefined; // unknown sub-path (e.g. /questions/:id) — let it pass through normally

  const [instRes, reviewsRes] = await Promise.all([
    fetch(`${API_BASE}/institutions/${slug}`),
    fetch(`${API_BASE}/institutions/${slug}/reviews?sort=helpful&pageSize=5`),
  ]);
  if (!instRes.ok) return undefined; // unknown college — fall through to the normal 404 the SPA renders

  const inst = ((await instRes.json()) as { data: InstitutionDetail }).data;
  const reviews = reviewsRes.ok ? (((await reviewsRes.json()) as { data: PublicReview[] }).data ?? []) : [];

  let questionCount: number | undefined;
  if (tab === 'questions') {
    const qRes = await fetch(`${API_BASE}/institutions/${slug}/questions`);
    questionCount = qRes.ok ? ((((await qRes.json()) as { data: unknown[] }).data ?? []).length) : 0;
  }
  const seo = collegeSeoMeta(inst, tab, questionCount);
  const html = injectHead(await fetchIndexHtml(request), {
    title: seo.title,
    description: seo.description,
    canonical: `${origin}${seo.path}`,
    structuredData: tab === 'overview' ? [...collegeStructuredData(inst, origin), faqStructuredData(inst)] : collegeStructuredData(inst, origin),
  });
  return botResponse(injectRootContent(html, collegeContentHtml(inst, reviews, tab)));
}

async function handleHome(request: Request, origin: string): Promise<Response> {
  const html = injectHead(await fetchIndexHtml(request), {
    title: homeSeo.title,
    description: homeSeo.description,
    canonical: `${origin}/`,
    structuredData: [...homeStructuredData(origin), homeVideoStructuredData(origin), homeFaqStructuredData()],
  });
  const guidesRes = await fetch(`${API_BASE}/guides`).catch(() => null);
  const guides = guidesRes && guidesRes.ok ? (((await guidesRes.json()) as { data: { slug: string; title: string; description: string }[] }).data ?? []) : [];
  return botResponse(injectRootContent(html, homeContentHtml(guides)));
}

async function handleCollegesListing(request: Request, origin: string): Promise<Response> {
  const html = injectHead(await fetchIndexHtml(request), {
    title: collegesListingSeo.title,
    description: collegesListingSeo.description,
    canonical: `${origin}/colleges`,
  });
  // Every college as a plain link, so crawlers can reach all college pages
  // from one place (the visitor page loads them 16 at a time).
  const all: { slug: string; name: string }[] = [];
  for (let page = 1; page <= 10; page++) {
    const res = await fetch(`${API_BASE}/institutions?sort=name&pageSize=50&page=${page}`).catch(() => null);
    if (!res || !res.ok) break;
    const items = (((await res.json()) as { data: { slug: string; name: string }[] }).data ?? []);
    all.push(...items);
    if (items.length < 50) break;
  }
  const links = all.map((c) => `<li><a href="/college/${c.slug}">${escapeHtml(c.name)}</a></li>`).join('');
  return botResponse(
    injectRootContent(
      html,
      `<h1>Colleges in India: student reviews</h1><p>Browse ${all.length} colleges and universities with verified student reviews, admission steps and FAQs.</p><ul>${links}</ul>`,
    ),
  );
}

async function handleRankings(request: Request, origin: string, metricSlug?: string): Promise<Response | undefined> {
  const active = RANKING_TABS.find((t) => t.slug === (metricSlug ?? '')) ?? RANKING_TABS[0];
  if (metricSlug && !RANKING_TABS.some((t) => t.slug === metricSlug)) return undefined; // unknown metric slug — let it 404 normally
  const seo = rankingSeo(active.label);
  const html = injectHead(await fetchIndexHtml(request), {
    title: seo.title,
    description: seo.description,
    canonical: `${origin}/rankings${metricSlug ? `/${metricSlug}` : ''}`,
  });
  return botResponse(html);
}

async function handleGuidesIndex(request: Request, origin: string): Promise<Response | undefined> {
  const res = await fetch(`${API_BASE}/guides`);
  if (!res.ok) return undefined;
  const guides = ((await res.json()) as { data: GuideSummary[] }).data;
  const html = injectHead(await fetchIndexHtml(request), {
    title: guidesIndexSeo.title,
    description: guidesIndexSeo.description,
    canonical: `${origin}/guides`,
  });
  return botResponse(injectRootContent(html, guidesIndexContentHtml(guides)));
}

async function handleGuide(request: Request, origin: string, slug: string): Promise<Response | undefined> {
  const res = await fetch(`${API_BASE}/guides/${encodeURIComponent(slug)}`);
  if (!res.ok) return undefined; // unknown guide — let the SPA render its not-found state
  const guide = ((await res.json()) as { data: Guide }).data;
  const html = injectHead(await fetchIndexHtml(request), {
    title: `${guide.title} — StudentReview`,
    description: guide.description,
    canonical: `${origin}/guides/${guide.slug}`,
    ogTitle: guide.title,
    structuredData: guideStructuredData(guide, origin),
  });
  return botResponse(injectRootContent(html, guideContentHtml(guide)));
}

export default async function middleware(request: Request) {
  const ua = request.headers.get('user-agent') ?? '';
  if (!isbot(ua)) return next();

  const url = new URL(request.url);
  const origin = url.origin;
  const parts = url.pathname.split('/').filter(Boolean); // '/college/x/reviews' -> ['college','x','reviews']

  try {
    let response: Response | undefined;
    if (parts.length === 0) {
      response = await handleHome(request, origin);
    } else if (parts[0] === 'colleges' && parts.length === 1) {
      response = await handleCollegesListing(request, origin);
    } else if (parts[0] === 'rankings' && parts.length <= 2) {
      response = await handleRankings(request, origin, parts[1]);
    } else if (parts[0] === 'college' && parts.length <= 3) {
      response = await handleCollege(request, origin, parts[1], parts[2]);
    } else if (parts[0] === 'guides' && parts.length === 1) {
      response = await handleGuidesIndex(request, origin);
    } else if (parts[0] === 'guides' && parts.length === 2) {
      response = await handleGuide(request, origin, parts[1]);
    }
    return response ?? next();
  } catch {
    // Any failure (backend down, malformed data, etc.) must never break the
    // page — fall back to the exact same SPA a real visitor would get.
    return next();
  }
}
