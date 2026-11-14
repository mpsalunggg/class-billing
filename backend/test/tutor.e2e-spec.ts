import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { createTestApp } from './helpers/app.js';
import { signIn, type SeedAccount } from './helpers/auth.js';
import { buildTutorScenario, type TutorScenario } from './helpers/scenario.js';
import { resetDatabase } from './helpers/reset.js';

// Runs top to bottom against one tutor scenario: the order of the tests is the
// order a tutor works in (schedule, teach, write the logbook, submit, earn).
describe('Tutor', () => {
  let app: INestApplication<App>;
  let scenario: TutorScenario;

  const as = async (account: SeedAccount) => {
    const token = await signIn(account);
    const server = app.getHttpServer();
    const auth = (req: request.Test) => req.set('Authorization', `Bearer ${token}`);
    return {
      get: (path: string) => auth(request(server).get(`/api${path}`)),
      post: (path: string, body?: object) => auth(request(server).post(`/api${path}`)).send(body),
      put: (path: string, body: object) => auth(request(server).put(`/api${path}`)).send(body),
      delete: (path: string) => auth(request(server).delete(`/api${path}`)),
    };
  };

  beforeAll(async () => {
    await resetDatabase();
    app = await createTestApp();
    scenario = await buildTutorScenario();
  });

  afterAll(async () => {
    await app.close();
  });

  describe('access', () => {
    it('keeps students and admins out of the tutor pages', async () => {
      const student = await (await as('student1')).get('/earnings').expect(403);
      expect(student.body.error.code).toBe('forbidden');

      const admin = await (await as('admin')).post('/lessons', {
        classId: scenario.classId,
        startAt: '2026-12-04T09:00:00Z',
        endAt: '2026-12-04T10:00:00Z',
      });
      expect(admin.status).toBe(403);
      expect(admin.body.error.code).toBe('forbidden');
    });
  });

  describe('scheduling', () => {
    it('schedules a lesson in one of their own classes', async () => {
      const res = await (await as('tutor2'))
        .post('/lessons', {
          classId: scenario.classId,
          startAt: '2026-12-01T09:00:00Z',
          endAt: '2026-12-01T10:30:00Z',
        })
        .expect(201);

      expect(res.body.data).toMatchObject({ status: 'scheduled', hours: 1.5, className: 'Tutor Scenario Class' });
    });

    it('refuses a lesson that ends before it starts', async () => {
      const res = await (await as('tutor2'))
        .post('/lessons', {
          classId: scenario.classId,
          startAt: '2026-12-02T10:00:00Z',
          endAt: '2026-12-02T09:00:00Z',
        })
        .expect(400);

      expect(res.body.error.code).toBe('validation_failed');
      expect(res.body.error.details).toHaveProperty('endAt');
    });

    it('refuses a lesson that overlaps another one', async () => {
      const res = await (await as('tutor2'))
        .post('/lessons', {
          classId: scenario.classId,
          startAt: '2026-12-01T10:00:00Z',
          endAt: '2026-12-01T11:00:00Z',
        })
        .expect(409);

      expect(res.body.error.code).toBe('lesson_overlap');
    });

    it('refuses a lesson in a class of another tutor', async () => {
      const res = await (await as('tutor2'))
        .post('/lessons', {
          classId: '00000000-0000-0000-0000-00000000f001',
          startAt: '2026-12-03T09:00:00Z',
          endAt: '2026-12-03T10:00:00Z',
        })
        .expect(409);

      expect(res.body.error.code).toBe('lesson_tutor_mismatch');
    });

    it('cancels a lesson that has not started, with a reason', async () => {
      const tutor = await as('tutor2');

      const started = await tutor.post(`/lessons/${scenario.pastLessonId}/cancel`, { reason: 'Late' }).expect(409);
      expect(started.body.error.code).toBe('lesson_already_started');

      const cancelled = await tutor
        .post(`/lessons/${scenario.futureLessonId}/cancel`, { reason: 'Public holiday' })
        .expect(200);
      expect(cancelled.body.data).toMatchObject({ status: 'cancelled', cancelReason: 'Public holiday' });
    });
  });

  describe('the logbook', () => {
    it('opens one logbook per class per month', async () => {
      const tutor = await as('tutor2');

      const opened = await tutor.post('/logbooks', { classId: scenario.classId, month: scenario.thisMonth }).expect(201);
      expect(opened.body.data).toMatchObject({ month: scenario.thisMonth, status: 'draft' });

      const again = await tutor.post('/logbooks', { classId: scenario.classId, month: scenario.thisMonth }).expect(200);
      expect(again.body.data.id).toBe(opened.body.data.id);
    });

    it('writes an entry for a lesson that has ended', async () => {
      const tutor = await as('tutor2');
      const logbooks = await tutor.get(`/logbooks?classId=${scenario.classId}`).expect(200);
      const logbook = logbooks.body.data.find((row: { month: string }) => row.month === scenario.thisMonth);

      const res = await tutor
        .put(`/logbooks/${logbook.id}/entries/${scenario.currentLessonId}`, {
          topic: 'Small talk',
          activities: 'Pair work',
          tutorObservation: 'Good progress',
          futureRecommendation: 'Keep practising',
        })
        .expect(200);

      expect(res.body.data).toMatchObject({ topic: 'Small talk', lesson: { hours: 1.5 } });
    });

    it('refuses an entry for a lesson that has not ended', async () => {
      const tutor = await as('tutor2');
      const logbooks = await tutor.get(`/logbooks?classId=${scenario.classId}`).expect(200);
      const logbook = logbooks.body.data.find((row: { month: string }) => row.month === scenario.thisMonth);

      const res = await tutor
        .put(`/logbooks/${logbook.id}/entries/${scenario.otherFutureLessonId}`, {
          topic: 'Too early',
          activities: 'Pair work',
          tutorObservation: 'Good progress',
          futureRecommendation: 'Keep practising',
        })
        .expect(409);

      expect(res.body.error.code).toBe('lesson_not_finished');
    });

    it('refuses an entry in the wrong month', async () => {
      const tutor = await as('tutor2');
      const res = await tutor
        .put(`/logbooks/${scenario.logbookId}/entries/${scenario.currentLessonId}`, {
          topic: 'Wrong month',
          activities: 'Pair work',
          tutorObservation: 'Good progress',
          futureRecommendation: 'Keep practising',
        })
        .expect(409);

      expect(res.body.error.code).toBe('lesson_wrong_month');
    });

    it('deletes an entry while the logbook is still a draft', async () => {
      const tutor = await as('tutor2');
      const logbooks = await tutor.get(`/logbooks?classId=${scenario.classId}`).expect(200);
      const logbook = logbooks.body.data.find((row: { month: string }) => row.month === scenario.thisMonth);

      const res = await tutor.delete(`/logbooks/${logbook.id}/entries/${scenario.currentLessonId}`).expect(200);
      expect(res.body.data).toBeNull();
    });

    it('refuses to submit while the month is still running', async () => {
      const tutor = await as('tutor2');
      const logbooks = await tutor.get(`/logbooks?classId=${scenario.classId}`).expect(200);
      const logbook = logbooks.body.data.find((row: { month: string }) => row.month === scenario.thisMonth);

      const res = await tutor.post(`/logbooks/${logbook.id}/submit`).expect(409);
      expect(res.body.error.code).toBe('month_not_finished');
    });

    it('submits last month once every finished lesson has an entry', async () => {
      const tutor = await as('tutor2');
      const res = await tutor.post(`/logbooks/${scenario.logbookId}/submit`).expect(200);
      expect(res.body.data.status).toBe('submitted');
    });
  });

  describe('earnings', () => {
    it('shows what is waiting for approval, without a student rate', async () => {
      const res = await (await as('tutor2')).get('/earnings').expect(200);

      expect(res.body.data.tutorRate).toBe(110_000);
      expect(res.body.data.summary.earnedToDate).toBe(0);
      expect(res.body.data.summary.waitingForApproval).toBe(165_000);
      expect(JSON.stringify(res.body.data)).not.toContain('studentRate');
    });

    it('counts the earnings once the admin approves the logbook', async () => {
      await (await as('admin')).post(`/logbooks/${scenario.logbookId}/approve`).expect(200);

      const res = await (await as('tutor2')).get('/earnings').expect(200);
      expect(res.body.data.summary.earnedToDate).toBe(165_000);
      expect(res.body.data.summary.waitingForApproval).toBe(0);
    });

    it('needs an admin to ask for another tutor', async () => {
      const res = await (await as('admin')).get('/earnings').expect(400);
      expect(res.body.error.code).toBe('validation_failed');
      expect(res.body.error.details).toHaveProperty('tutorId');

      const ok = await (await as('admin')).get(`/earnings?tutorId=${scenario.tutorId}`).expect(200);
      expect(ok.body.data.summary.earnedToDate).toBe(165_000);
    });
  });
});
