import type { InstitutionDetail } from '../../types';
import { formatLakh, placementSummary, programmeLabel, realEntranceExams } from '../collegeFacts';

// Isomorphic (no `window`/`document`) — used by both CollegeLayout's client-side
// <Helmet> and middleware.ts's edge-rendered HTML for bots, so the two can never
// drift out of sync. `origin` is passed in rather than read from `window.location`
// because the edge runtime has no `window`.

export type CollegeTab = 'overview' | 'reviews' | 'placements' | 'admissions' | 'courses' | 'jobs' | 'questions';

export interface CollegeSeoMeta {
  title: string;
  description: string;
  path: string;
}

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

export function collegeShortName(inst: { name: string; slug: string }): string | null {
  const exact = EXACT_SHORT_NAMES[inst.slug];
  if (exact) return exact;
  for (const [re, prefix] of SHORT_NAME_FAMILIES) {
    if (re.test(inst.name)) return inst.name.replace(re, prefix).trim();
  }
  return null;
}

// "IIT Bombay" when we know it, else the full name — the leading words of the title.
export function collegeSearchName(inst: { name: string; slug: string }): string {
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
export function collegeTabHasContent(inst: InstitutionDetail, tab: CollegeTab, questionCount?: number): boolean {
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

export function collegeSeoMeta(inst: InstitutionDetail, tab: CollegeTab, questionCount?: number): CollegeSeoMeta {
  const meta = tabSeoMeta(inst, tab);
  return collegeTabHasContent(inst, tab, questionCount) ? meta : { ...meta, path: `/college/${inst.slug}` };
}

function tabSeoMeta(inst: InstitutionDetail, tab: CollegeTab): CollegeSeoMeta {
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

// AggregateRating + Review — Google's rich-result eligibility for the star
// rating shown next to this page in search (needs >=1 rating to render).
// BreadcrumbList — Colleges > name trail shown in the SERP instead of the raw URL.
export function collegeStructuredData(inst: InstitutionDetail, origin: string) {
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
