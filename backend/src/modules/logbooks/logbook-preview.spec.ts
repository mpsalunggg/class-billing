import { computeEarningsPreview } from './logbook-preview.js';

const lesson = (id: string, hours = 1.5) => ({ id, hours });

describe('computeEarningsPreview', () => {
  it('pays every lesson at the current tutor rate', () => {
    // The brief's example: 90 minutes at Rp100,000 per hour earns Rp150,000.
    expect(computeEarningsPreview([lesson('a')], 100_000, new Set())).toEqual({
      lessons: 1,
      hours: 1.5,
      tutorRate: 100_000,
      total: 150_000,
      alreadyEarned: 0,
    });
  });

  it('adds up a month of lessons', () => {
    const preview = computeEarningsPreview([lesson('a'), lesson('b'), lesson('c'), lesson('d')], 100_000, new Set());
    expect(preview).toMatchObject({ lessons: 4, hours: 6, total: 600_000 });
  });

  it('does not pay a lesson twice', () => {
    const preview = computeEarningsPreview([lesson('a'), lesson('b')], 100_000, new Set(['a']));
    expect(preview).toMatchObject({ lessons: 2, total: 150_000, alreadyEarned: 1 });
  });

  it('handles an empty logbook', () => {
    expect(computeEarningsPreview([], 100_000, new Set())).toMatchObject({ lessons: 0, hours: 0, total: 0 });
  });
});
