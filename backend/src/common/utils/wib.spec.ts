import { hoursBetween, wibDate, wibMonth, wibMonthRange } from './wib.js';

describe('wib', () => {
  it('uses the Jakarta calendar day, not UTC', () => {
    // 18:00 UTC on 31 Oct is 01:00 on 1 Nov in WIB.
    expect(wibDate('2026-10-31T18:00:00Z')).toBe('2026-11-01');
    expect(wibMonth('2026-10-31T18:00:00Z')).toBe('2026-11');
  });

  it('gives month bounds in UTC for WIB midnight', () => {
    expect(wibMonthRange('2026-11')).toEqual({
      start: '2026-10-31T17:00:00.000Z',
      end: '2026-11-30T17:00:00.000Z',
    });
  });

  it('rolls December over to January', () => {
    expect(wibMonthRange('2026-12').end).toBe('2026-12-31T17:00:00.000Z');
  });

  it('measures lesson length in hours', () => {
    expect(hoursBetween('2026-11-03T09:00:00Z', '2026-11-03T10:30:00Z')).toBe(1.5);
  });
});
