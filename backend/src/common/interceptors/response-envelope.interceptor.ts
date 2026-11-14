import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { map, type Observable } from 'rxjs';
import { Page, type PageMeta } from '../pagination/page.js';

type Envelope<T> = { data: T | null } | { data: unknown[]; meta: PageMeta };

@Injectable()
export class ResponseEnvelopeInterceptor<T> implements NestInterceptor<T, Envelope<T>> {
  intercept(_context: ExecutionContext, next: CallHandler<T>): Observable<Envelope<T>> {
    return next
      .handle()
      .pipe(map((data) => (data instanceof Page ? { data: data.items, meta: data.meta } : { data: data ?? null })));
  }
}
