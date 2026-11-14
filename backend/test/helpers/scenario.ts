import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '../../src/database/database.types.js';
import { wibMonth } from '../../src/common/utils/wib.js';
import { signIn, type SeedAccount } from './auth.js';

export const SEED_CLASS_ID = '00000000-0000-0000-0000-00000000f001';
const HOUR = 3_600_000;

export async function dbAs(account: SeedAccount): Promise<SupabaseClient<Database>> {
  const token = await signIn(account);
  return createClient<Database>(process.env.SUPABASE_URL ?? '', process.env.SUPABASE_PUBLISHABLE_KEY ?? '', {
    global: { headers: { Authorization: `Bearer ${token}` } },
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

function check<T>(result: { data: T; error: unknown }): NonNullable<T> {
  if (result.error || result.data === null || result.data === undefined) {
    throw new Error(`Scenario step failed: ${JSON.stringify(result.error)}`);
  }
  return result.data;
}

/** For steps that return no rows (inserts without select). */
function ok(result: { error: unknown }): void {
  if (result.error) throw new Error(`Scenario step failed: ${JSON.stringify(result.error)}`);
}

/** First day of last WIB month at 16:00 WIB, plus `days`. */
function lastMonthAt(days: number): Date {
  const [year, month] = wibMonth().split('-').map(Number);
  const prev = month === 1 ? `${year - 1}-12` : `${year}-${String(month - 1).padStart(2, '0')}`;
  return new Date(new Date(`${prev}-01T16:00:00+07:00`).getTime() + days * 24 * HOUR);
}

export interface Scenario {
  invoiceStudent1: string;
  invoiceStudent2: string;
  enrollmentStudent1: string;
  lastMonth: string;
  pastLessonIds: string[];
  futureLessonId: string;
  logbookId: string;
}

/**
 * The state an admin works with, built through the same database functions
 * the app uses: two students enroll in the seeded class (capacity 2),
 * the tutor teaches two lessons last month, writes the logbook and submits it,
 * and schedules one lesson next week.
 */
export async function buildScenario(): Promise<Scenario> {
  const student1 = await dbAs('student1');
  const student2 = await dbAs('student2');
  const tutor = await dbAs('tutor1');

  const invoice1 = check(await student1.rpc('enroll_in_class', { p_class_id: SEED_CLASS_ID }));
  const invoice2 = check(await student2.rpc('enroll_in_class', { p_class_id: SEED_CLASS_ID }));

  const tutorId = (await tutor.auth.getUser()).data.user?.id ?? '';
  const lessonAt = (start: Date) => ({
    class_id: SEED_CLASS_ID,
    tutor_id: tutorId,
    start_at: start.toISOString(),
    end_at: new Date(start.getTime() + 1.5 * HOUR).toISOString(),
  });

  const past = check(
    await tutor.from('lessons').insert([lessonAt(lastMonthAt(2)), lessonAt(lastMonthAt(4))]).select('id'),
  );
  const future = check(
    await tutor
      .from('lessons')
      .insert(lessonAt(new Date(Date.now() + 7 * 24 * HOUR)))
      .select('id')
      .single(),
  );

  const lastMonth = wibMonth(lastMonthAt(0));
  const logbook = check(
    await tutor.from('logbooks').insert({ class_id: SEED_CLASS_ID, month: `${lastMonth}-01` }).select('id').single(),
  );
  ok(
    await tutor.from('logbook_entries').insert(
      past.map((lesson, i) => ({
        logbook_id: logbook.id,
        lesson_id: lesson.id,
        topic: `Topic ${i + 1}`,
        activities: 'Pair work',
        tutor_observation: 'Good progress',
        future_recommendation: 'Keep practising',
      })),
    ),
  );
  check(await tutor.rpc('submit_logbook', { p_logbook_id: logbook.id }));

  return {
    invoiceStudent1: invoice1.id,
    invoiceStudent2: invoice2.id,
    enrollmentStudent1: invoice1.enrollment_id,
    lastMonth,
    pastLessonIds: past.map((lesson) => lesson.id),
    futureLessonId: future.id,
    logbookId: logbook.id,
  };
}
