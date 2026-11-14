import type { INestApplication } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { Env } from '../config/env.schema.js';
import { SupabaseExceptionFilter } from './filters/supabase-exception.filter.js';
import { ResponseEnvelopeInterceptor } from './interceptors/response-envelope.interceptor.js';
import { createZodValidationPipe } from './pipes/zod-validation.pipe.js';

// Shared by main.ts and the e2e tests so both run the same HTTP setup.
export function configureApp(app: INestApplication) {
  const config = app.get(ConfigService<Env, true>);

  app.setGlobalPrefix('api');
  app.enableCors({ origin: config.get('FRONTEND_URL', { infer: true }) });
  app.useGlobalPipes(createZodValidationPipe());
  app.useGlobalInterceptors(new ResponseEnvelopeInterceptor());
  app.useGlobalFilters(new SupabaseExceptionFilter());
  return app;
}
