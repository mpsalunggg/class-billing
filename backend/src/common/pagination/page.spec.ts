import type { PostgrestError } from '@supabase/supabase-js';
import { Page, pageMeta, pageRange, toPage } from './page.js';

const query = { page: 3, pageSize: 20 };

describe('pageRange', () => {
  it('returns the inclusive rows of the page', () => {
    expect(pageRange({ page: 1, pageSize: 20 })).toEqual([0, 19]);
    expect(pageRange(query)).toEqual([40, 59]);
  });
});

describe('pageMeta', () => {
  it('rounds the page count up', () => {
    expect(pageMeta(41, query)).toEqual({ page: 3, pageSize: 20, total: 41, totalPages: 3 });
    expect(pageMeta(0, query).totalPages).toBe(0);
  });
});

describe('toPage', () => {
  it('wraps the rows with the counted total', () => {
    const page = toPage({ data: ['a', 'b'], error: null, count: 42 }, query);
    expect(page).toBeInstanceOf(Page);
    expect(page.items).toEqual(['a', 'b']);
    expect(page.meta.total).toBe(42);
  });

  it('returns an empty page with the real total past the last page', () => {
    const error = {
      code: 'PGRST103',
      message: 'Requested range not satisfiable',
      details: 'An offset of 40 was requested, but there are only 6 rows.',
      hint: '',
    } as PostgrestError;
    const page = toPage({ data: null, error, count: null }, query);
    expect(page.items).toEqual([]);
    expect(page.meta).toEqual({ page: 3, pageSize: 20, total: 6, totalPages: 1 });
  });

  it('rethrows any other error', () => {
    const error = { code: '42501', message: 'denied', details: '', hint: '' } as PostgrestError;
    expect(() => toPage({ data: null, error, count: null }, query)).toThrow();
  });

  it('maps items and keeps the meta', () => {
    const page = toPage({ data: [1, 2], error: null, count: 2 }, query).map((n) => n * 10);
    expect(page.items).toEqual([10, 20]);
    expect(page.meta.total).toBe(2);
  });
});
