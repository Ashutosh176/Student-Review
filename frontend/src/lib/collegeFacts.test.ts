import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { admissionGuide, collegeFaqs, collegeHighlights, realEntranceExams } from './collegeFacts';
import type { InstitutionDetail } from '@/types';

const START = '// ---- collegeFacts (shared with middleware.ts) ----';
const END = '// ---- end collegeFacts ----';

function sharedBlock(path: string): string {
  const text = readFileSync(resolve(__dirname, path), 'utf8').replace(/\r\n/g, '\n');
  const start = text.indexOf(START);
  const end = text.indexOf(END);
  expect(start).toBeGreaterThanOrEqual(0);
  expect(end).toBeGreaterThan(start);
  return text.slice(start, end);
}

const base = {
  name: 'Indian Institute of Technology Tirupati',
  slug: 'indian-institute-of-technology-tirupati',
  type: 'IIT',
  establishedYear: 2015,
  website: 'https://www.iittp.ac.in/',
  entranceExams: ['JEE Advanced'],
  courses: [{ id: 'c1', name: 'B.Tech in Computer Science and Engineering', level: 'UG' }],
  locations: [{ city: 'Tirupati', state: 'Andhra Pradesh', country: 'India' }],
  summary: { reviewCount: 0, verifiedCount: 0, ratings: [] },
} as unknown as InstitutionDetail;

describe('collegeFacts', () => {
  it('middleware.ts carries an identical copy of the shared block', () => {
    expect(sharedBlock('../../middleware.ts')).toBe(sharedBlock('./collegeFacts.ts'));
  });

  it('builds highlights from our own data only', () => {
    const rows = Object.fromEntries(collegeHighlights(base).map((r) => [r.label, r.value]));
    expect(rows).toMatchObject({
      Established: '2015',
      Location: 'Tirupati, Andhra Pradesh',
      'Entrance exams': 'JEE Advanced',
      'Programmes listed': '1 (undergraduate)',
      'Student reviews': 'None yet',
      'Official website': 'www.iittp.ac.in',
    });
  });

  it('drops placeholder entrance exam text', () => {
    expect(realEntranceExams({ entranceExams: ['University / state-level entrance tests and merit', 'CUET'] })).toEqual(['CUET']);
  });

  it('gives type-specific admission steps', () => {
    expect(admissionGuide(base).steps.join(' ')).toContain('JoSAA');
    expect(admissionGuide({ ...base, type: 'MEDICAL_COLLEGE', slug: 'madras-medical-college' }).steps.join(' ')).toContain('NEET (UG)');
    expect(
      admissionGuide({ ...base, type: 'MEDICAL_COLLEGE', slug: 'national-institute-of-mental-health-and-neurosciences' }).steps.join(' '),
    ).toContain('INI-CET');
    expect(admissionGuide({ ...base, type: 'LAW_SCHOOL' }).steps.join(' ')).toContain('CLAT');
  });

  it('answers "is it good" honestly when there are no reviews', () => {
    const good = collegeFaqs(base).find((f) => f.q.startsWith('Is '))!;
    expect(good.a).toContain('No student has reviewed');
  });
});

describe('institution type label', () => {
  it('reads the name for universities stored under a course category', async () => {
    const { institutionTypeLabel } = await import('./collegeFacts');
    expect(institutionTypeLabel('ENGINEERING_COLLEGE', 'Lovely Professional University')).toBe('University');
    expect(institutionTypeLabel('ARTS_SCIENCE_COLLEGE', 'Osmania University')).toBe('University');
    expect(institutionTypeLabel('MANAGEMENT_INSTITUTE', 'Faculty of Management Studies, University of Delhi')).toBe('Management institute');
    expect(institutionTypeLabel('PRIVATE_UNIVERSITY', 'Chandigarh Group of Colleges')).toBe('Group of colleges');
    expect(institutionTypeLabel('IIT', 'Indian Institute of Technology Bombay')).toContain('Indian Institute of Technology');
  });
});

describe('NIRF placement helpers', () => {
  const stats = {
    source: 'NIRF',
    year: 2025,
    nirfId: 'IR-E-U-0456',
    sourceUrl: 'https://www.nirfindia.org/x.pdf',
    sections: [
      { programme: 'PG 2-year', rows: [{ year: '2023-24', graduating: 900, placed: 600, medianSalary: 1200000, higherStudies: 10 }] },
      {
        programme: 'UG 4-year',
        rows: [
          { year: '2022-23', graduating: 639, placed: 496, medianSalary: 1663440, higherStudies: 96 },
          { year: '2023-24', graduating: 714, placed: 549, medianSalary: 1750000, higherStudies: 153 },
        ],
      },
      { programme: 'UG 5-year', rows: [{ year: '2023-24', graduating: 0, placed: 0, medianSalary: 0, higherStudies: 0 }] },
    ],
  };

  it('leads with the main programme for the college type and drops empty ones', async () => {
    const { placementSections, placementSummary } = await import('./collegeFacts');
    expect(placementSections({ type: 'IIT', placementStats: stats }).map((s) => s.programme)).toEqual(['UG 4-year', 'PG 2-year']);
    expect(placementSections({ type: 'MANAGEMENT_INSTITUTE', placementStats: stats })[0].programme).toBe('PG 2-year');
    expect(placementSummary({ type: 'IIT', placementStats: stats })).toMatchObject({ programme: 'UG 4-year', year: '2023-24', medianSalary: 1750000, nirfYear: 2025 });
    expect(placementSummary({ type: 'IIT', placementStats: null })).toBeNull();
  });

  it('formats salaries in lakh and labels programmes', async () => {
    const { formatLakh, programmeLabel } = await import('./collegeFacts');
    expect(formatLakh(1750000)).toBe('₹17.5 lakh');
    expect(formatLakh(425000)).toBe('₹4.25 lakh');
    expect(formatLakh(3100000)).toBe('₹31 lakh');
    expect(programmeLabel('UG 4-year')).toBe('4-year undergraduate programmes');
  });

  it('adds the median salary to the highlights', () => {
    const rows = collegeHighlights({ ...base, placementStats: stats });
    expect(rows.find((r) => r.label === 'Median salary (NIRF 2025)')?.value).toBe('₹17.5 lakh a year, 4-year undergraduate programmes, 2023-24 batch');
  });
});

describe('JoSAA cutoff helpers', () => {
  it('picks the latest year and round, the main quota, and sorts by closing rank', async () => {
    const { josaaCutoffs, defaultQuota, filterCutoffs } = await import('./collegeFacts');
    const c = (id: string, year: number, round: number, quota: string, closing: number, category = 'OPEN', gender = 'Gender-Neutral') =>
      ({ id, courseId: id, course: { name: id }, examName: 'JEE Main', category, year, round, quota, gender, openingRank: 1, closingRank: closing }) as never;
    const inst = {
      admissionCutoffs: [c('old', 2024, 6, 'OS', 5), c('r5', 2025, 5, 'OS', 9), c('ee', 2025, 6, 'OS', 3000), c('cse', 2025, 6, 'OS', 800), c('hs', 2025, 6, 'HS', 400)],
    } as unknown as InstitutionDetail;
    const j = josaaCutoffs(inst)!;
    expect(j.year).toBe(2025);
    expect(j.round).toBe(6);
    expect(j.rows.map((r) => r.id).sort()).toEqual(['cse', 'ee', 'hs']);
    expect(defaultQuota(j.rows)).toBe('OS');
    expect(filterCutoffs(j.rows, 'OPEN', 'Gender-Neutral', 'OS').map((r) => r.id)).toEqual(['cse', 'ee']);
  });

  it('returns null when a college has no JoSAA cutoffs', async () => {
    const { josaaCutoffs } = await import('./collegeFacts');
    expect(josaaCutoffs({ admissionCutoffs: [] } as unknown as InstitutionDetail)).toBeNull();
  });
});
