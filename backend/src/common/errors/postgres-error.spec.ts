import { isPostgrestError, toApiError } from './postgres-error.js';

const pgError = (code: string, message: string) => ({ code, message, details: null, hint: null });

describe('toApiError', () => {
  it('passes through codes raised by our functions and triggers', () => {
    const error = toApiError(pgError('P0001', 'class_full'));
    expect(error.code).toBe('class_full');
    expect(error.getStatus()).toBe(409);
  });

  it.each([
    ['23P01', 'lesson_overlap', 409],
    ['23505', 'conflict', 409],
    ['42501', 'forbidden', 403],
    ['PGRST116', 'not_found', 404],
  ])('maps SQLSTATE %s to %s', (sqlstate, code, status) => {
    const error = toApiError(pgError(sqlstate, 'some database message'));
    expect(error.code).toBe(code);
    expect(error.getStatus()).toBe(status);
  });

  it('hides unknown database errors behind internal_error', () => {
    const error = toApiError(pgError('XX000', 'column "secret" does not exist'));
    expect(error.code).toBe('internal_error');
    expect(error.message).not.toContain('secret');
  });
});

describe('isPostgrestError', () => {
  it('recognises the shape Supabase returns', () => {
    expect(isPostgrestError(pgError('P0001', 'class_full'))).toBe(true);
  });

  it('ignores ordinary errors', () => {
    expect(isPostgrestError(new Error('boom'))).toBe(false);
    expect(isPostgrestError(null)).toBe(false);
  });
});
