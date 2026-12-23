import { describe, expect, it } from 'vitest';
import { postAuthPath, reviewReturnPath } from './authRedirect';

describe('postAuthPath', () => {
  it('goes home by default', () => {
    expect(postAuthPath(undefined)).toBe('/');
    expect(postAuthPath(null)).toBe('/');
    expect(postAuthPath({ from: { pathname: '/dashboard', search: '' } })).toBe('/');
  });

  it('returns to the review form with its college preselected', () => {
    const state = { from: { pathname: '/write-review', search: '?college=osmania-university&utm_source=home_nudge' } };
    expect(postAuthPath(state)).toBe('/write-review?college=osmania-university&utm_source=home_nudge');
    expect(reviewReturnPath(state)).toBe('/write-review?college=osmania-university&utm_source=home_nudge');
  });

  it('ignores anything that is not a plain query string', () => {
    expect(postAuthPath({ from: { pathname: '/write-review', search: '//evil.example' } })).toBe('/write-review');
    expect(postAuthPath({ from: { pathname: 'https://evil.example/write-review' } })).toBe('/');
  });
});
