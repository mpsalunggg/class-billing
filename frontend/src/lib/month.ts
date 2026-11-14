const wibDay = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Jakarta",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
})

/** "2026-11": the WIB month a timestamp falls in. */
export function wibMonthOf(iso: string): string {
  return wibDay.format(new Date(iso)).slice(0, 7)
}

/** "2026-11": the current month in WIB. */
export function currentWibMonth(): string {
  return wibMonthOf(new Date().toISOString())
}

/** "2026-11" + 1 → "2026-12". */
export function shiftMonth(month: string, delta: number): string {
  const [year, m] = month.split("-").map(Number)
  const date = new Date(Date.UTC(year, m - 1 + delta, 1))
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}`
}

export function isMonth(value: string | null): value is string {
  return value !== null && /^\d{4}-(0[1-9]|1[0-2])$/.test(value)
}
