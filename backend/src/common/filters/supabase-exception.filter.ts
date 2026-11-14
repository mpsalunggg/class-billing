import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import type { Response } from 'express';
import { ApiError } from '../errors/api-error.js';
import { ERROR_CODES, type ErrorCode } from '../errors/error-codes.js';
import { isPostgrestError, toApiError } from '../errors/postgres-error.js';

const CODE_BY_STATUS: Partial<Record<number, ErrorCode>> = {
  [HttpStatus.BAD_REQUEST]: 'validation_failed',
  [HttpStatus.UNAUTHORIZED]: 'unauthorized',
  [HttpStatus.FORBIDDEN]: 'forbidden',
  [HttpStatus.NOT_FOUND]: 'not_found',
};

// Services may `throw error` straight from Supabase; this turns it, ApiError,
// and Nest's own exceptions into `{ error: { code, message, details? } }`.
@Catch()
export class SupabaseExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(SupabaseExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost) {
    const response = host.switchToHttp().getResponse<Response>();
    const error = this.toApiError(exception);

    response.status(error.getStatus()).json({
      error: {
        code: error.code,
        message: error.message,
        ...(error.details && { details: error.details }),
      },
    });
  }

  private toApiError(exception: unknown): ApiError {
    if (exception instanceof ApiError) return exception;

    if (isPostgrestError(exception)) {
      const mapped = toApiError(exception);
      if (mapped.code === 'internal_error') this.logger.error(exception);
      return mapped;
    }

    if (exception instanceof HttpException) {
      return new ApiError(CODE_BY_STATUS[exception.getStatus()] ?? 'internal_error');
    }

    this.logger.error(exception);
    return new ApiError('internal_error', ERROR_CODES.internal_error[1]);
  }
}
