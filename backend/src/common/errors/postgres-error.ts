import { ApiError } from './api-error.js';
import { isErrorCode } from './error-codes.js';

export interface PostgrestLikeError {
  code: string;
  message: string;
  details?: string | null;
  hint?: string | null;
}

export function isPostgrestError(value: unknown): value is PostgrestLikeError {
  return (
    typeof value === 'object' &&
    value !== null &&
    typeof (value as PostgrestLikeError).code === 'string' &&
    typeof (value as PostgrestLikeError).message === 'string' &&
    'details' in value
  );
}

export function toApiError(error: PostgrestLikeError): ApiError {
  // DB functions and triggers raise a stable code as the message, e.g. `class_full`.
  if (isErrorCode(error.message)) {
    return new ApiError(error.message);
  }

  switch (error.code) {
    case '23P01': // exclusion_violation: a tutor's lessons overlap
      return new ApiError('lesson_overlap');
    case '23505': // unique_violation
      return new ApiError('conflict');
    case '42501': // insufficient_privilege / RLS
      return new ApiError('forbidden');
    case 'PGRST116': // .single() found no row (hidden by RLS or missing)
      return new ApiError('not_found');
    default:
      return new ApiError('internal_error');
  }
}
