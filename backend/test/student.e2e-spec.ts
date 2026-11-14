import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { wibMonth } from '../src/common/utils/wib.js';
import { createTestApp } from './helpers/app.js';
import { signIn, type SeedAccount } from './helpers/auth.js';
import { resetDatabase } from './helpers/reset.js';
import { dbAs, SEED_CLASS_ID } from './helpers/scenario.js';

const HOUR = 3_600_000;

// Runs top to bottom: the order of the tests is a student's path from finding
// a class to reading the approved logbook.
describe('Student', () => {
  let app: INestApplication<App>;
  let ayuInvoiceId: string;
  let approvedLogbookId: string;

  const as = async (account: SeedAccount) => {
    const token = await signIn(account);
    const server = app.getHttpServer();
    const auth = (req: request.Test) => req.set('Authorization', `Bearer ${token}`);
    return {
      get: (path: string) => auth(request(server).get(`/api${path}`)),
      post: (path: string, body?: object) => auth(request(server).post(`/api${path}`)).send(body),
    };
  };

  // The tutor teaches one lesson last month (logbook approved), schedules one
  // next week, and opens this month's logbook (still a draft).
  async function teach() {
    const tutor = await dbAs('tutor1');
    const tutorId = (await tutor.auth.getUser()).data.user?.id ?? '';
    const [year, month] = wibMonth().split('-').map(Number);
    const lastMonth = month === 1 ? `${year - 1}-12` : `${year}-${String(month - 1).padStart(2, '0')}`;
    const lesson = (start: Date) => ({
      class_id: SEED_CLASS_ID,
      tutor_id: tutorId,
      start_at: start.toISOString(),
      end_at: new Date(start.getTime() + 1.5 * HOUR).toISOString(),
    });

    const { data: past } = await tutor
      .from('lessons')
      .insert(lesson(new Date(`${lastMonth}-10T16:00:00+07:00`)))
      .select('id')
      .single();
    await tutor.from('lessons').insert(lesson(new Date(Date.now() + 7 * 24 * HOUR)));

    const { data: logbook } = await tutor
      .from('logbooks')
      .insert({ class_id: SEED_CLASS_ID, month: `${lastMonth}-01` })
      .select('id')
      .single();
    await tutor.from('logbook_entries').insert({
      logbook_id: logbook?.id ?? '',
      lesson_id: past?.id ?? '',
      topic: 'Introductions',
      activities: 'Pair interviews',
      tutor_observation: 'Confident with names',
      future_recommendation: 'Practise past tense',
    });
    await tutor.rpc('submit_logbook', { p_logbook_id: logbook?.id ?? '' });
    await (await dbAs('admin')).rpc('request_changes', { p_logbook_id: logbook?.id ?? '', p_note: 'Fix the date' });
    await tutor.rpc('submit_logbook', { p_logbook_id: logbook?.id ?? '' });
    await (await dbAs('admin')).rpc('approve_logbook', { p_logbook_id: logbook?.id ?? '' });
    approvedLogbookId = logbook?.id ?? '';

    await tutor.from('logbooks').insert({ class_id: SEED_CLASS_ID, month: `${wibMonth()}-01` });
  }

  beforeAll(async () => {
    await resetDatabase();
    app = await createTestApp();
  });

  afterAll(async () => {
    await app.close();
  });

  describe('access', () => {
    it.each([
      ['get', '/classes/catalogue'],
      ['get', '/enrollments/mine'],
      ['get', '/invoices/mine'],
      ['post', '/enrollments'],
    ] as const)('tutors cannot %s %s', async (method, path) => {
      const tutor = await as('tutor1');
      const res = await (method === 'get' ? tutor.get(path) : tutor.post(path, { classId: SEED_CLASS_ID }));
      expect(res.status).toBe(403);
    });
  });

  describe('finding and joining a class', () => {
    it('shows the package price, never the rates', async () => {
      const res = await (await as('student1')).get('/classes/catalogue').expect(200);
      expect(res.body.data).toEqual([
        expect.objectContaining({ id: SEED_CLASS_ID, seatsLeft: 2, packageHours: 12, packagePrice: 1_800_000 }),
      ]);
      expect(res.body.data[0]).not.toHaveProperty('tutorRate');
      expect(res.body.data[0]).not.toHaveProperty('studentRate');
    });

    it('enrolls once and issues an invoice for one package', async () => {
      const ayu = await as('student1');
      const res = await ayu.post('/enrollments', { classId: SEED_CLASS_ID }).expect(201);
      expect(res.body.data.invoice).toMatchObject({ status: 'unpaid', hours: 12, rate: 150_000, amount: 1_800_000 });
      ayuInvoiceId = res.body.data.invoice.id;

      const again = await ayu.post('/enrollments', { classId: SEED_CLASS_ID }).expect(409);
      expect(again.body.error.code).toBe('already_enrolled');
    });

    it('turns students away once the class is full', async () => {
      await (await as('student2')).post('/enrollments', { classId: SEED_CLASS_ID }).expect(201);
      const full = await (await as('student3')).post('/enrollments', { classId: SEED_CLASS_ID }).expect(409);
      expect(full.body.error.code).toBe('class_full');
    });
  });

  describe('before paying', () => {
    beforeAll(teach);

    it('holds the seat and points to the unpaid invoice', async () => {
      const res = await (await as('student1')).get('/enrollments/mine').expect(200);
      expect(res.body.data).toEqual([
        expect.objectContaining({
          status: 'pending',
          class: expect.objectContaining({ id: SEED_CLASS_ID, tutorName: 'Budi Santoso' }),
          hours: { bought: 0, used: 0, left: 0 },
          openInvoice: expect.objectContaining({ id: ayuInvoiceId, status: 'unpaid' }),
          estimate: null,
        }),
      ]);
      expect(res.body.data[0].openInvoice).not.toHaveProperty('student');
    });

    it('hides the schedule and every logbook', async () => {
      const ayu = await as('student1');
      expect((await ayu.get('/lessons').expect(200)).body.data).toEqual([]);
      expect((await ayu.get('/logbooks').expect(200)).body.data).toEqual([]);
    });
  });

  describe('after the admin marks the invoice paid', () => {
    beforeAll(async () => {
      await (await as('admin')).post(`/invoices/${ayuInvoiceId}/mark-paid`).expect(200);
    });

    it('shows hours and no open invoice', async () => {
      const res = await (await as('student1')).get('/enrollments/mine').expect(200);
      expect(res.body.data[0]).toMatchObject({ status: 'active', hours: { bought: 12, left: 12 }, openInvoice: null });
    });

    it('shows the schedule', async () => {
      const res = await (await as('student1')).get('/lessons').expect(200);
      expect(res.body.data.length).toBeGreaterThan(0);
      expect(res.body.data[0]).not.toHaveProperty('hasEntry');
    });

    it('shows approved logbooks only, without review notes', async () => {
      const ayu = await as('student1');
      const list = await ayu.get('/logbooks').expect(200);
      expect(list.body.data).toEqual([expect.objectContaining({ id: approvedLogbookId, status: 'approved' })]);
      expect(list.body.data[0]).not.toHaveProperty('reviewNote');

      const detail = await ayu.get(`/logbooks/${approvedLogbookId}`).expect(200);
      expect(detail.body.data.entries).toHaveLength(1);
      expect(detail.body.data).not.toHaveProperty('reviewNote');
      expect(detail.body.data).not.toHaveProperty('lessonsWithoutEntry');
    });

    it('lists only their own invoices', async () => {
      const ayu = await (await as('student1')).get('/invoices/mine').expect(200);
      expect(ayu.body.data).toEqual([expect.objectContaining({ id: ayuInvoiceId, status: 'paid' })]);
      expect(ayu.body.meta).toEqual({ page: 1, pageSize: 20, total: 1, totalPages: 1 });
      expect(ayu.body.data[0]).not.toHaveProperty('student');

      const rizky = await (await as('student2')).get('/invoices/mine').expect(200);
      expect(rizky.body.data).toHaveLength(1);
      expect(rizky.body.data[0].id).not.toBe(ayuInvoiceId);
    });
  });
});
