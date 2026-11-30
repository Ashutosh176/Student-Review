import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { homeSeo } from './seo/siteSeo';

const START = '// ---- homeContent (shared with middleware.ts) ----';
const END = '// ---- end homeContent ----';

function read(path: string) {
  return readFileSync(resolve(__dirname, path), 'utf8').replace(/\r\n/g, '\n');
}

function sharedBlock(text: string): string {
  const start = text.indexOf(START);
  const end = text.indexOf(END);
  expect(start).toBeGreaterThanOrEqual(0);
  expect(end).toBeGreaterThan(start);
  return text.slice(start, end);
}

describe('homeContent', () => {
  it('middleware.ts carries an identical copy of the shared block', () => {
    expect(sharedBlock(read('../../middleware.ts'))).toBe(sharedBlock(read('./homeContent.ts')));
  });

  it('middleware.ts uses the same home title and description as the page', () => {
    const mw = read('../../middleware.ts');
    expect(mw).toContain(homeSeo.title);
    expect(mw).toContain(homeSeo.description);
  });
});
