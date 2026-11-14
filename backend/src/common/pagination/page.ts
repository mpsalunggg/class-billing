import type { PostgrestError } from '@supabase/supabase-js';
import type { PageQuery } from '../schemas/page.schema.js';

export interface PageMeta {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

/** One page of a list. The response envelope sends it as `{ data: items, meta }`. */
export class Page<T> {
  constructor(
    readonly items: T[],
    readonly meta: PageMeta,
  ) {}

  map<U>(fn: (item: T) => U): Page<U> {
    return new Page(this.items.map(fn), this.meta);
  }
}

/** The inclusive row range PostgREST's `.range(from, to)` expects. */
export function pageRange({ page, pageSize }: PageQuery): [number, number] {
  const from = (page - 1) * pageSize;
  return [from, from + pageSize - 1];
}

export function pageMeta(total: number, { page, pageSize }: PageQuery): PageMeta {
  return { page, pageSize, total, totalPages: Math.ceil(total / pageSize) };
}

interface CountedResult<Row> {
  data: Row[] | null;
  error: PostgrestError | null;
  count: number | null;
}

/**
 * Turns a ranged, counted query result into a page. PostgREST answers a page
 * past the end with 416 (PGRST103) instead of an empty list; supabase-js drops
 * the count then, so it is read from the error details.
 */
export function toPage<Row>(result: CountedResult<Row>, query: PageQuery): Page<Row> {
  if (result.error) {
    const total = totalFromRangeError(result.error);
    if (total === null) throw result.error;
    return new Page([], pageMeta(total, query));
  }
  const rows = result.data ?? [];
  return new Page(rows, pageMeta(result.count ?? rows.length, query));
}

// "An offset of 40 was requested, but there are only 6 rows."
function totalFromRangeError(error: PostgrestError): number | null {
  if (error.code !== 'PGRST103') return null;
  const match = /only (\d+) rows?/.exec(error.details ?? '');
  return match ? Number(match[1]) : null;
}
