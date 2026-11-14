import { StandardSchemaValidationPipe } from '@nestjs/common';
import { ApiError, type ErrorDetails } from '../errors/api-error.js';

// Validates `@Body({ schema })`, `@Query({ schema })` and `@Param(..., { schema })`
// with Zod; failures become `validation_failed` with one message per field.
export function createZodValidationPipe() {
  return new StandardSchemaValidationPipe({
    exceptionFactory: (issues) => {
      const details: ErrorDetails = {};
      for (const issue of issues) {
        const field = issue.path?.map((p) => (typeof p === 'object' ? p.key : p)).join('.') || '_';
        details[field] ??= issue.message;
      }
      return new ApiError('validation_failed', undefined, details);
    },
  });
}
