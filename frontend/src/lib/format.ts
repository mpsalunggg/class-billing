const TIME_ZONE = "Asia/Jakarta"

const idr = new Intl.NumberFormat("id-ID", { maximumFractionDigits: 0 })

export function formatIdr(amount: number): string {
  return `Rp${idr.format(amount)}`
}

export function formatHours(hours: number): string {
  return `${Number(hours.toFixed(2))} h`
}

const dateFormat = new Intl.DateTimeFormat("en-GB", {
  timeZone: TIME_ZONE,
  weekday: "short",
  day: "numeric",
  month: "short",
  year: "numeric",
})

const timeFormat = new Intl.DateTimeFormat("en-GB", {
  timeZone: TIME_ZONE,
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
})

/** "Tue, 3 Nov 2026" */
export function formatWibDate(iso: string): string {
  return dateFormat.format(new Date(iso))
}

/** "16:00" */
export function formatWibTime(iso: string): string {
  return timeFormat.format(new Date(iso))
}

/** "16:00–17:30 WIB" */
export function formatWibRange(startIso: string, endIso: string): string {
  return `${formatWibTime(startIso)}–${formatWibTime(endIso)} WIB`
}

/** "2026-12" → "1 December 2026" */
export function formatMonthStart(month: string): string {
  const [year, m] = month.split("-").map(Number)
  return new Date(Date.UTC(year, m - 1, 1)).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  })
}

/** "2026-11" → "November 2026" */
export function formatMonth(month: string): string {
  const [year, m] = month.split("-").map(Number)
  return new Date(Date.UTC(year, m - 1, 1)).toLocaleDateString("en-GB", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  })
}
