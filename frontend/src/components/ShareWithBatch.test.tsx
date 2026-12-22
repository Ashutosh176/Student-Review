// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { ShareWithBatch } from './ShareWithBatch';

describe('ShareWithBatch', () => {
  it('shows a tagged review link and switches to Hinglish', () => {
    render(<ShareWithBatch slug="osmania-university" name="Osmania University" />);
    expect(screen.getByText(/I just reviewed Osmania University/)).toBeTruthy();
    expect(document.body.textContent).toContain('/write-review?college=osmania-university&utm_source=batch_share&utm_medium=whatsapp');
    fireEvent.click(screen.getByText('Hinglish'));
    expect(screen.getByText(/Maine abhi Osmania University ka review likha/)).toBeTruthy();
    expect(screen.getByText('Share on WhatsApp')).toBeTruthy();
  });
});
