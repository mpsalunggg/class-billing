import { estimateRunOut } from './run-out.js';

// Lessons at 16:00 WIB (09:00 UTC), 1.5 hours each.
const lesson = (day: string) => ({ startAt: `${day}T09:00:00Z`, hours: 1.5 });

describe('estimateRunOut', () => {
  it('flags a student whose upcoming lessons use up the hours left', () => {
    // 4.5 hours covers exactly 17, 21 and 24 Nov.
    const runOut = estimateRunOut(4.5, [lesson('2026-11-24'), lesson('2026-11-17'), lesson('2026-11-21'), lesson('2026-11-26')]);
    expect(runOut).toEqual({ low: true, runsOutOn: '2026-11-24', lessonsCovered: 3 });
  });

  it('counts the lesson that runs past the last hours as the last one covered', () => {
    expect(estimateRunOut(2, [lesson('2026-11-17'), lesson('2026-11-21')])).toEqual({
      low: true,
      runsOutOn: '2026-11-21',
      lessonsCovered: 2,
    });
  });

  it('does not flag a student with more hours than the schedule ahead', () => {
    expect(estimateRunOut(12, [lesson('2026-11-17'), lesson('2026-11-21')])).toEqual({ low: false, runsOutOn: null, lessonsCovered: 2 });
  });

  it('flags a student with no hours left, without a date', () => {
    expect(estimateRunOut(0, [lesson('2026-11-17')])).toEqual({ low: true, runsOutOn: null, lessonsCovered: 0 });
  });

  it('does not flag when nothing is scheduled', () => {
    expect(estimateRunOut(4.5, [])).toEqual({ low: false, runsOutOn: null, lessonsCovered: 0 });
  });
});
