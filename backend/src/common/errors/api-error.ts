import { HttpException } from '@nestjs/common';
import { ERROR_CODES, type ErrorCode } from './error-codes.js';

export type ErrorDetails = Record<string, string>;

export class ApiError extends HttpException {
  constructor(
    readonly code: ErrorCode,
    message?: string,
    readonly details?: ErrorDetails,
  ) {
    const [status, defaultMessage] = ERROR_CODES[code];
    super(message ?? defaultMessage, status);
  }
}
