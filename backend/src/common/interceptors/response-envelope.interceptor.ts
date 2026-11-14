import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { map, type Observable } from 'rxjs';

@Injectable()
export class ResponseEnvelopeInterceptor<T> implements NestInterceptor<T, { data: T | null }> {
  intercept(_context: ExecutionContext, next: CallHandler<T>): Observable<{ data: T | null }> {
    return next.handle().pipe(map((data) => ({ data: data ?? null })));
  }
}
