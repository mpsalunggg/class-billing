import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { createTestApp } from './helpers/app.js';
import { signIn, type SeedAccount } from './helpers/auth.js';

describe('GET /api/me', () => {
  let app: INestApplication<App>;

  beforeAll(async () => {
    app = await createTestApp();
  });

  afterAll(async () => {
    await app.close();
  });

  it('rejects a request without a token', () => {
    return request(app.getHttpServer())
      .get('/api/me')
      .expect(401)
      .expect({ error: { code: 'unauthorized', message: 'Please sign in again.' } });
  });

  it('rejects an invalid token', () => {
    return request(app.getHttpServer())
      .get('/api/me')
      .set('Authorization', 'Bearer not-a-token')
      .expect(401);
  });

  it.each<[SeedAccount, string, string]>([
    ['admin', 'admin', 'Nadia Putri'],
    ['tutor1', 'tutor', 'Budi Santoso'],
    ['student1', 'student', 'Ayu Lestari'],
  ])('returns the profile and role for %s', async (account, role, fullName) => {
    const token = await signIn(account);

    const response = await request(app.getHttpServer())
      .get('/api/me')
      .set('Authorization', `Bearer ${token}`)
      .expect(200);

    expect(response.body.data).toMatchObject({
      email: `${account}@stargeneration.test`,
      fullName,
      role,
    });
  });
});
