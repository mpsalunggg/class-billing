import { Injectable } from '@nestjs/common';
import { ApiError } from '../../common/errors/api-error.js';
import type { AuthUser } from '../../common/types/auth-user.js';
import { toNumber } from '../../common/utils/numbers.js';
import { hoursBetween } from '../../common/utils/wib.js';
import { type Db, SupabaseService } from '../../supabase/supabase.service.js';
import { type EarningsDto, toEarningsDto } from './earnings.mapper.js';
import {
  type ApprovedEarning,
  buildEarnings,
  type EarningsLesson,
  type EarningsLogbook,
  type LogbookStatus,
} from './earnings-summary.js';

interface ClassRow {
  id: string;
  name: string;
  tutor_rate: number | string;
}

interface LessonRow {
  id: string;
  start_at: string;
  end_at: string;
}

interface LogbookRow {
  id: string;
  class_id: string;
  month: string;
  status: LogbookStatus;
  entries: { lesson: LessonRow | null }[];
}

interface EarningRow {
  lesson_id: string;
  hours: number | string;
  rate_snapshot: number | string;
  amount: number | string;
}

@Injectable()
export class EarningsService {
  constructor(private readonly supabase: SupabaseService) {}

  /**
   * What a tutor earned and what is still waiting for approval.
   *
   * A tutor only ever sees their own; an admin asks for another tutor by id.
   */
  async list(user: AuthUser, tutorId?: string): Promise<EarningsDto> {
    const targetId = user.role === 'admin' ? tutorId : user.id;
    if (!targetId) {
      throw new ApiError('validation_failed', undefined, { tutorId: 'Required.' });
    }

    const db = this.supabase.forUser(user.accessToken);
    const classes = await this.findClasses(db, targetId);

    const [logbooks, earnings] = await Promise.all([
      this.findLogbooks(db, classes.map((klass) => klass.id)),
      this.findEarnings(db, targetId),
    ]);

    const summary = buildEarnings({
      classes: classes.map((klass) => ({
        id: klass.id,
        name: klass.name,
        tutorRate: toNumber(klass.tutor_rate),
      })),
      logbooks,
      earnings,
    });

    return toEarningsDto(summary);
  }

  private async findClasses(db: Db, tutorId: string): Promise<ClassRow[]> {
    const { data, error } = await db
      .from('classes')
      .select('id, name, tutor_rate')
      .eq('tutor_id', tutorId)
      .overrideTypes<ClassRow[], { merge: false }>();
    if (error) throw error;
    return data;
  }

  /** Submitted logbooks are waiting for approval; approved ones are already paid. */
  private async findLogbooks(db: Db, classIds: string[]): Promise<EarningsLogbook[]> {
    if (classIds.length === 0) return [];

    const { data, error } = await db
      .from('logbooks')
      .select(
        `
        id, class_id, month, status,
        entries:logbook_entries(lesson:lessons(id, start_at, end_at))
      `,
      )
      .in('class_id', classIds)
      .in('status', ['submitted', 'approved'])
      .overrideTypes<LogbookRow[], { merge: false }>();
    if (error) throw error;

    return data.map((logbook) => ({
      id: logbook.id,
      classId: logbook.class_id,
      month: logbook.month.slice(0, 7),
      status: logbook.status,
      lessons: logbook.entries
        .map((entry) => entry.lesson)
        .filter((lesson): lesson is LessonRow => lesson !== null)
        .map((lesson) => ({
          id: lesson.id,
          classId: logbook.class_id,
          startAt: lesson.start_at,
          endAt: lesson.end_at,
          hours: hoursBetween(lesson.start_at, lesson.end_at),
        })),
    }));
  }

  private async findEarnings(db: Db, tutorId: string): Promise<ApprovedEarning[]> {
    const { data, error } = await db
      .from('tutor_earnings')
      .select('lesson_id, hours, rate_snapshot, amount')
      .eq('tutor_id', tutorId)
      .overrideTypes<EarningRow[], { merge: false }>();
    if (error) throw error;

    return data.map((earning) => ({
      lessonId: earning.lesson_id,
      rate: toNumber(earning.rate_snapshot),
      amount: toNumber(earning.amount),
    }));
  }
}

export type { EarningsLesson };
