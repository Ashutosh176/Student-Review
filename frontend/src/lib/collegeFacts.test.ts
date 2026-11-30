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
