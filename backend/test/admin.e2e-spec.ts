import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { createTestApp } from './helpers/app.js';
import { signIn, type SeedAccount } from './helpers/auth.js';
import { buildScenario, dbAs, SEED_CLASS_ID, type Scenario } from './helpers/scenario.js';
import { resetDatabase } from './helpers/reset.js';

// Runs top to bottom against one scenario: the order of the tests is the order
// an admin would work in (review the dashboard, take payments, approve logbooks).
describe('Admin', () => {
  let app: INestApplication<App>;
  let scenario: Scenario;

  const as = async (account: SeedAccount) => {
    const token = await signIn(account);
    const server = app.getHttpServer();
    const auth = (req: request.Test) => req.set('Authorization', `Bearer ${token}`);
    return {
      get: (path: string) => auth(request(server).get(`/api${path}`)),
      post: (path: string, body?: object) => auth(request(server).post(`/api${path}`)).send(body),
      patch: (path: string, body: object) => auth(request(server).patch(`/api${path}`)).send(body),
    };
  };

  beforeAll(async () => {
    await resetDatabase();
    app = await createTestApp();
    scenario = await buildScenario();
  });

  afterAll(async () => {
    await app.close();
  });

  describe('access', () => {
    it.each([
      ['tutor1', '/invoices'],
      ['student1', '/dashboard'],
      ['student1', '/students'],
      ['tutor1', '/tutors'],
    ] as const)('%s cannot open %s', async (account, path) => {
      const res = await (await as(account)).get(path);
      expect(res.status).toBe(403);
      expect(res.body.error.code).toBe('forbidden');
    });
  });

  describe('dashboard', () => {
    it('shows what needs attention, most blocking first', async () => {
      const res = await (await as('admin')).get('/dashboard').expect(200);
      const { stats, attention } = res.body.data;

      expect(stats.unpaidInvoices).toMatchObject({ count: 2, amount: 3_600_000 });
      expect(stats.students).toEqual({ active: 0, pending: 2, seats: 2 });
      expect(attention.map((item: { type: string }) => item.type)).toEqual([
        'logbook_submitted',
        'invoice_unpaid',
        'invoice_unpaid',
      ]);
    });
  });

  describe('classes', () => {
    it('creates a class with its price in one step', async () => {
      const tutors = (await (await as('admin')).get('/tutors').expect(200)).body.data;
      const res = await (await as('admin'))
        .post('/classes', {
          name: 'Math Olympiad Prep',
          tutorId: tutors[1].id,
          capacity: 4,
          packageHours: 8,
          studentRate: 175_000,
          tutorRate: 120_000,
        })
        .expect(201);

      expect(res.body.data).toMatchObject({
        name: 'Math Olympiad Prep',
        capacity: 4,
        seatsTaken: 0,
        studentRate: 175_000,
        tutorRate: 120_000,
        marginPerHour: 55_000,
      });
    });

    it('rejects an invalid class with field messages', async () => {
      const res = await (await as('admin')).post('/classes', { capacity: 0 }).expect(400);
      expect(res.body.error.code).toBe('validation_failed');
      expect(res.body.error.details).toHaveProperty('name');
      expect(res.body.error.details).toHaveProperty('capacity');
    });

    it('never shows tutors the student rate', async () => {
      const res = await (await as('tutor1')).get('/classes').expect(200);
      expect(res.body.data).toHaveLength(1);
      expect(res.body.data[0]).not.toHaveProperty('studentRate');
      expect(res.body.data[0]).not.toHaveProperty('marginPerHour');
    });

    it('will not lower capacity below the students holding a seat', async () => {
      const res = await (await as('admin')).patch(`/classes/${SEED_CLASS_ID}`, { capacity: 1 }).expect(409);
      expect(res.body.error.code).toBe('capacity_below_enrolled');
    });
  });

  describe('pagination', () => {
    it('pages a list and reports the total', async () => {
      const admin = await as('admin');
      const first = await admin.get('/invoices?status=unpaid&pageSize=1').expect(200);
      expect(first.body.data).toHaveLength(1);
      expect(first.body.meta).toEqual({ page: 1, pageSize: 1, total: 2, totalPages: 2 });

      const second = await admin.get('/invoices?status=unpaid&pageSize=1&page=2').expect(200);
      expect(second.body.data).toHaveLength(1);
      expect(second.body.data[0].id).not.toBe(first.body.data[0].id);
    });

    it('returns an empty page past the end, with the real total', async () => {
      const res = await (await as('admin')).get('/invoices?status=unpaid&page=99').expect(200);
      expect(res.body).toEqual({ data: [], meta: { page: 99, pageSize: 20, total: 2, totalPages: 1 } });
    });

    it('rejects a page or page size out of range', async () => {
      const admin = await as('admin');
      const tooBig = await admin.get('/invoices?pageSize=101').expect(400);
      expect(tooBig.body.error.details).toHaveProperty('pageSize');
      const zero = await admin.get('/students?page=0').expect(400);
      expect(zero.body.error.details).toHaveProperty('page');
    });

    it.each(['/students', '/logbooks'])('pages %s, 20 rows by default', async (path) => {
      const res = await (await as('admin')).get(path).expect(200);
      expect(res.body.meta).toMatchObject({ page: 1, pageSize: 20 });
      expect(res.body.meta.total).toBe(res.body.data.length);
    });
  });

  describe('invoices', () => {
    it('lists unpaid invoices with readable numbers', async () => {
      const res = await (await as('admin')).get('/invoices?status=unpaid').expect(200);
      expect(res.body.data).toHaveLength(2);
      expect(res.body.data[0].number).toMatch(/^INV-\d{4}$/);
      expect(res.body.data[0]).toMatchObject({ hours: 12, rate: 150_000, amount: 1_800_000 });
    });

    it('marks an invoice paid once', async () => {
      const admin = await as('admin');
      const paid = await admin.post(`/invoices/${scenario.invoiceStudent1}/mark-paid`).expect(200);
      expect(paid.body.data).toMatchObject({ status: 'paid', paidBy: { fullName: 'Nadia Putri' } });

      const again = await admin.post(`/invoices/${scenario.invoiceStudent1}/mark-paid`).expect(409);
      expect(again.body.error.code).toBe('invoice_not_unpaid');
    });

    it('needs a reason to void', async () => {
      const admin = await as('admin');
      const missing = await admin.post(`/invoices/${scenario.invoiceStudent2}/void`, { reason: ' ' }).expect(400);
      expect(missing.body.error.details).toHaveProperty('reason');

      const voided = await admin
        .post(`/invoices/${scenario.invoiceStudent2}/void`, { reason: 'Student withdrew before paying' })
        .expect(200);
      expect(voided.body.data).toMatchObject({ status: 'void', voidReason: 'Student withdrew before paying' });
    });
  });

  describe('students', () => {
    it('lists students with their hours', async () => {
      const res = await (await as('admin')).get('/students').expect(200);
      const ayu = res.body.data.find((s: { email: string }) => s.email === 'student1@stargeneration.test');
      expect(ayu.enrollments[0]).toMatchObject({ status: 'active', hours: { bought: 12 } });
    });

    it('issues one renewal at a time', async () => {
      const admin = await as('admin');
      const renewal = await admin.post(`/enrollments/${scenario.enrollmentStudent1}/renew`).expect(201);
      expect(renewal.body.data).toMatchObject({ status: 'unpaid', hours: 12, amount: 1_800_000 });

      const again = await admin.post(`/enrollments/${scenario.enrollmentStudent1}/renew`).expect(409);
      expect(again.body.error.code).toBe('unpaid_invoice_exists');
    });
  });

  describe('schedules', () => {
    it('lists a month of lessons in WIB with their logbook state', async () => {
      const res = await (await as('admin')).get(`/lessons?month=${scenario.lastMonth}`).expect(200);
      expect(res.body.data).toHaveLength(2);
      expect(res.body.data[0]).toMatchObject({ hours: 1.5, hasEnded: true, hasEntry: true });
    });

    it('cancels only lessons that have not started, with a reason', async () => {
      const admin = await as('admin');
      const past = await admin.post(`/lessons/${scenario.pastLessonIds[0]}/cancel`, { reason: 'Late' }).expect(409);
      expect(past.body.error.code).toBe('lesson_already_started');

      const future = await admin
        .post(`/lessons/${scenario.futureLessonId}/cancel`, { reason: 'Public holiday' })
        .expect(200);
      expect(future.body.data).toMatchObject({ status: 'cancelled', cancelReason: 'Public holiday' });
    });
  });

  describe('logbook review', () => {
    it('previews what the tutor will earn', async () => {
      const res = await (await as('admin')).get(`/logbooks/${scenario.logbookId}/preview`).expect(200);
      expect(res.body.data).toEqual({
        tutor: expect.objectContaining({ fullName: 'Budi Santoso' }),
        lessons: 2,
        hours: 3,
        tutorRate: 100_000,
        total: 300_000,
        alreadyEarned: 0,
      });
    });

    it('needs a note to request changes', async () => {
      const res = await (await as('admin')).post(`/logbooks/${scenario.logbookId}/request-changes`, { note: '' });
      expect(res.status).toBe(400);
      expect(res.body.error.details).toHaveProperty('note');
    });

    it('approves once and pays each lesson once', async () => {
      const admin = await as('admin');
      await admin.post(`/logbooks/${scenario.logbookId}/approve`).expect(200);
      const second = await admin.post(`/logbooks/${scenario.logbookId}/approve`).expect(200);
      expect(second.body.data.status).toBe('approved');

      const { data: earnings } = await (await dbAs('admin')).from('tutor_earnings').select('amount');
      expect(earnings?.map((e) => Number(e.amount))).toEqual([150_000, 150_000]);
    });

    it('shows the approved logbook to the paid student, without review notes', async () => {
      const res = await (await as('student1')).get(`/logbooks/${scenario.logbookId}`).expect(200);
      expect(res.body.data.status).toBe('approved');
      expect(res.body.data.entries).toHaveLength(2);
      expect(res.body.data).not.toHaveProperty('reviewNote');
      expect(res.body.data).not.toHaveProperty('lessonsWithoutEntry');
    });
  });
});
