import type { INestApplication } from '@nestjs/common';
import { createClient } from '@supabase/supabase-js';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import type { Database } from '../src/database/database.types.js';
import { createTestApp } from './helpers/app.js';
import { signIn, type SeedAccount } from './helpers/auth.js';
import { resetDatabase } from './helpers/reset.js';
import { SEED_CLASS_ID } from './helpers/scenario.js';

const client = () =>
  createClient<Database>(process.env.SUPABASE_URL ?? '', process.env.SUPABASE_PUBLISHABLE_KEY ?? '', {
    auth: { persistSession: false, autoRefreshToken: false },
  });

const signUp = (email: string, data: Record<string, string>) =>
  client().auth.signUp({ email, password: 'password123', options: { data } });

// Students register themselves; the database always makes them students.
// Runs top to bottom: the second test registers the student the rest use.
describe('Registration', () => {
  let app: INestApplication<App>;
  let token: string;
  const email = 'new.student@example.test';

  const as = (bearer: string) => {
    const server = app.getHttpServer();
    const auth = (req: request.Test) => req.set('Authorization', `Bearer ${bearer}`);
    return {
      get: (path: string) => auth(request(server).get(`/api${path}`)),
      post: (path: string, body?: object) => auth(request(server).post(`/api${path}`)).send(body),
    };
  };

  beforeAll(async () => {
    await resetDatabase();
    app = await createTestApp();
  });

  afterAll(async () => {
    await app.close();
  });

  it('signs up a student and returns a session', async () => {
    const { data, error } = await signUp('plain@example.test', { full_name: 'Plain Student' });
    expect(error).toBeNull();
    expect(data.session).not.toBeNull();

    const res = await as(data.session!.access_token).get('/me').expect(200);
    expect(res.body.data).toMatchObject({ email: 'plain@example.test', fullName: 'Plain Student', role: 'student' });
  });

  it('ignores a role in the sign-up metadata', async () => {
    const { data, error } = await signUp(email, { full_name: '  Rina Halim ', role: 'admin' });
    expect(error).toBeNull();
    token = data.session!.access_token;

    const me = await as(token).get('/me').expect(200);
    expect(me.body.data).toMatchObject({ fullName: 'Rina Halim', role: 'student' });

    const res = await as(token).get('/students').expect(403);
    expect(res.body.error.code).toBe('forbidden');
  });

  it('cannot change its own role or add a profile', async () => {
    const db = createClient<Database>(process.env.SUPABASE_URL ?? '', process.env.SUPABASE_PUBLISHABLE_KEY ?? '', {
      global: { headers: { Authorization: `Bearer ${token}` } },
      auth: { persistSession: false, autoRefreshToken: false },
    });

    const update = await db.from('profiles').update({ role: 'admin' }).eq('email', email).select();
    expect(update.data ?? []).toHaveLength(0);

    const insert = await db.from('profiles').insert({
      id: '00000000-0000-0000-0000-000000000999',
      email: 'fake.admin@example.test',
      full_name: 'Fake Admin',
      role: 'admin',
    });
    expect(insert.error?.code).toBe('42501');

    const me = await as(token).get('/me').expect(200);
    expect(me.body.data.role).toBe('student');
  });

  it.each([
    ['an empty name', { full_name: '   ' }],
    ['no name', {}],
  ])('refuses a sign-up with %s', async (_case, data) => {
    const { data: result, error } = await signUp(`noname${Object.keys(data).length}@example.test`, data);
    expect(error).not.toBeNull();
    expect(result.session).toBeNull();
  });

  it('refuses an email that is already registered', async () => {
    const { error } = await signUp(email, { full_name: 'Someone Else' });
    expect(error?.code).toBe('user_already_exists');
  });

  it.each<[SeedAccount, string]>([
    ['admin', 'admin'],
    ['tutor1', 'tutor'],
    ['student1', 'student'],
  ])('keeps the seeded %s account and role', async (account, role) => {
    const res = await as(await signIn(account)).get('/me').expect(200);
    expect(res.body.data.role).toBe(role);
  });

  it('lets the new student find a class and enroll', async () => {
    const catalogue = await as(token).get('/classes/catalogue').expect(200);
    expect(catalogue.body.data.map((row: { id: string }) => row.id)).toContain(SEED_CLASS_ID);

    await as(token).post('/enrollments', { classId: SEED_CLASS_ID }).expect(201);

    const invoices = await as(token).get('/invoices/mine').expect(200);
    expect(invoices.body.data).toHaveLength(1);
    expect(invoices.body.data[0]).toMatchObject({ status: 'unpaid' });
  });
});
