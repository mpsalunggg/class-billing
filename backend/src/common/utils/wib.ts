// Business dates are in WIB (Asia/Jakarta, UTC+7, no daylight saving).

const WIB_OFFSET = '+07:00';

const dateFormat = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Asia/Jakarta',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

/** "2026-11-24" for the WIB calendar day the instant falls on. */
export function wibDate(at: Date | string): string {
  return dateFormat.format(typeof at === 'string' ? new Date(at) : at);
}

/** "2026-11" for the WIB month the instant falls on. */
export function wibMonth(at: Date | string = new Date()): string {
  return wibDate(at).slice(0, 7);
}

/** ISO bounds of a WIB month, end exclusive: "2026-11" → 1 Nov 00:00 WIB … 1 Dec 00:00 WIB. */
export function wibMonthRange(month: string): { start: string; end: string } {
  const [year, m] = month.split('-').map(Number);
  const next = m === 12 ? `${year + 1}-01` : `${year}-${String(m + 1).padStart(2, '0')}`;
  return {
    start: new Date(`${month}-01T00:00:00${WIB_OFFSET}`).toISOString(),
    end: new Date(`${next}-01T00:00:00${WIB_OFFSET}`).toISOString(),
  };
}

/** Lesson length in hours, rounded to minutes. */
export function hoursBetween(startAt: string, endAt: string): number {
  const minutes = Math.round((new Date(endAt).getTime() - new Date(startAt).getTime()) / 60_000);
  return minutes / 60;
}
