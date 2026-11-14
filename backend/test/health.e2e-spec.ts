import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { createTestApp } from './helpers/app.js';
import { signIn } from './helpers/auth.js';

describe('GET /api/health', () => {
  let app: INestApplication<App>;

  beforeAll(async () => {
    app = await createTestApp();
  });

  afterAll(async () => {
    await app.close();
  });

  it('answers without a token', () => {
    return request(app.getHttpServer())
      .get('/api/health')
      .expect(200)
      .expect({ data: { status: 'ok' } });
  });

  it('wraps unknown routes in the error envelope', async () => {
    const token = await signIn('admin');
    return request(app.getHttpServer())
      .get('/api/does-not-exist')
      .set('Authorization', `Bearer ${token}`)
      .expect(404)
      .expect({ error: { code: 'not_found', message: 'Not found.' } });
  });
});
