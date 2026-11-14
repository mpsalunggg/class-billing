// PostgREST may return `numeric` as a string to keep precision; amounts here
// are rupiah and hours, which fit safely in a JS number.
export function toNumber(value: number | string | null | undefined): number {
  return value === null || value === undefined ? 0 : Number(value);
}
