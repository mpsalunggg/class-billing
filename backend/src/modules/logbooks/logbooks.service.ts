import { Injectable } from '@nestjs/common';
import { ApiError } from '../../common/errors/api-error.js';
import type { AuthUser } from '../../common/types/auth-user.js';
import { toNumber } from '../../common/utils/numbers.js';
import { hoursBetween, wibMonthRange } from '../../common/utils/wib.js';
import { type Db, SupabaseService } from '../../supabase/supabase.service.js';
import { computeEarningsPreview, type EarningsPreview } from './logbook-preview.js';
import {
  type LessonRefRow,
  type LogbookDetailDto,
  type LogbookDetailRow,
  type LogbookSummaryDto,
  type LogbookSummaryRow,
  toApiMonth,
  toDbMonth,
  toLogbookDetailDto,
  toLogbookSummaryDto,
} from './logbooks.mapper.js';
import type { ListLogbooksQuery, RequestChangesInput } from './schemas/logbook.schema.js';

const SUMMARY_COLUMNS = `
  id, month, status, review_note,
  class:classes(id, name),
  entries:logbook_entries(count)
`;

const DETAIL_COLUMNS = `
  id, class_id, month, status, review_note,
  class:classes(id, name, tutor:profiles!classes_tutor_id_fkey(id, full_name)),
  entries:logbook_entries(
    topic, activities, tutor_observation, future_recommendation,
    lesson:lessons(id, start_at, end_at)
  )
`;

export interface EarningsPreviewDto extends EarningsPreview {
  tutor: { id: string; fullName: string };
}

@Injectable()
export class LogbooksService {
  constructor(private readonly supabase: SupabaseService) {}

  async list(user: AuthUser, { classId, month, status }: ListLogbooksQuery): Promise<LogbookSummaryDto[]> {
    let query = this.supabase
      .forUser(user.accessToken)
      .from('logbooks')
      .select(SUMMARY_COLUMNS)
      .order('month', { ascending: false });
    if (classId) query = query.eq('class_id', classId);
    if (month) query = query.eq('month', toDbMonth(month));
    if (status) query = query.eq('status', status);

    const { data, error } = await query.overrideTypes<LogbookSummaryRow[], { merge: false }>();
    if (error) throw error;
    return data.map((row) => toLogbookSummaryDto(row, user.role));
  }

  async get(user: AuthUser, id: string): Promise<LogbookDetailDto> {
    const db = this.supabase.forUser(user.accessToken);
    const logbook = await this.findLogbook(db, id);
    const missing = user.role === 'student' ? [] : await this.lessonsWithoutEntry(db, logbook);
    return toLogbookDetailDto(logbook, user.role, missing);
  }

  async preview(user: AuthUser, id: string): Promise<EarningsPreviewDto> {
    const db = this.supabase.forUser(user.accessToken);
    const logbook = await this.findLogbook(db, id);

    const lessons = logbook.entries
      .map((entry) => entry.lesson)
      .filter((lesson): lesson is LessonRefRow => lesson !== null)
      .map((lesson) => ({ id: lesson.id, hours: hoursBetween(lesson.start_at, lesson.end_at) }));

    const [rate, earned] = await Promise.all([
      db.from('classes').select('tutor_rate').eq('id', logbook.class_id).single(),
      db.from('tutor_earnings').select('lesson_id').in('lesson_id', lessons.map((lesson) => lesson.id)),
    ]);
    if (rate.error) throw rate.error;
    if (earned.error) throw earned.error;

    const earnedIds = new Set(earned.data.map((row) => row.lesson_id));
    return {
      tutor: { id: logbook.class?.tutor?.id ?? '', fullName: logbook.class?.tutor?.full_name ?? '' },
      ...computeEarningsPreview(lessons, toNumber(rate.data.tutor_rate), earnedIds),
    };
  }

  async requestChanges(user: AuthUser, id: string, { note }: RequestChangesInput): Promise<LogbookDetailDto> {
    const { error } = await this.supabase
      .forUser(user.accessToken)
      .rpc('request_changes', { p_logbook_id: id, p_note: note });
    if (error) throw error;
    return this.get(user, id);
  }

  async approve(user: AuthUser, id: string): Promise<LogbookDetailDto> {
    const { error } = await this.supabase.forUser(user.accessToken).rpc('approve_logbook', { p_logbook_id: id });
    if (error) throw error;
    return this.get(user, id);
  }

  private async findLogbook(db: Db, id: string): Promise<LogbookDetailRow> {
    const { data, error } = await db
      .from('logbooks')
      .select(DETAIL_COLUMNS)
      .eq('id', id)
      .maybeSingle()
      .overrideTypes<LogbookDetailRow, { merge: false }>();
    if (error) throw error;
    if (!data) throw new ApiError('logbook_not_found');
    return data;
  }

  private async lessonsWithoutEntry(db: Db, logbook: LogbookDetailRow): Promise<LessonRefRow[]> {
    const { start, end } = wibMonthRange(toApiMonth(logbook.month));
    const { data, error } = await db
      .from('lessons')
      .select('id, start_at, end_at, entry:logbook_entries(id)')
      .eq('class_id', logbook.class_id)
      .eq('status', 'scheduled')
      .gte('start_at', start)
      .lt('start_at', end)
      .lte('end_at', new Date().toISOString())
      .order('start_at');
    if (error) throw error;
    return data.filter((lesson) => lesson.entry === null);
  }
}
