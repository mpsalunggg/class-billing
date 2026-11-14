import { Injectable } from '@nestjs/common';
import { ApiError } from '../../common/errors/api-error.js';
import { type Page, pageRange, toPage } from '../../common/pagination/page.js';
import type { AuthUser } from '../../common/types/auth-user.js';
import { toNumber } from '../../common/utils/numbers.js';
import { hoursBetween, wibMonth, wibMonthRange } from '../../common/utils/wib.js';
import { type Db, SupabaseService } from '../../supabase/supabase.service.js';
import { computeEarningsPreview, type EarningsPreview } from './logbook-preview.js';
import {
  type LessonRefRow,
  type LogbookDetailDto,
  type LogbookDetailRow,
  type LogbookEntryDto,
  type LogbookSummaryDto,
  type LogbookSummaryRow,
  toApiMonth,
  toDbMonth,
  toLessonRef,
  toLogbookDetailDto,
  toLogbookSummaryDto,
} from './logbooks.mapper.js';
import type {
  CreateLogbookInput,
  ListLogbooksQuery,
  LogbookEntryInput,
  RequestChangesInput,
} from './schemas/logbook.schema.js';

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

  async list(user: AuthUser, { classId, month, status, ...page }: ListLogbooksQuery): Promise<Page<LogbookSummaryDto>> {
    let query = this.supabase
      .forUser(user.accessToken)
      .from('logbooks')
      .select(SUMMARY_COLUMNS, { count: 'exact' })
      .order('month', { ascending: false })
      .order('id');
    if (classId) query = query.eq('class_id', classId);
    if (month) query = query.eq('month', toDbMonth(month));
    if (status) query = query.eq('status', status);

    const result = await query.range(...pageRange(page)).overrideTypes<LogbookSummaryRow[], { merge: false }>();
    return toPage(result, page).map((row) => toLogbookSummaryDto(row, user.role));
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

  /**
   * Opens the logbook for a class and month. A tutor can only open one per
   * class per month; opening it again returns the one that is already there.
   */
  async create(user: AuthUser, { classId, month }: CreateLogbookInput): Promise<{ logbook: LogbookDetailDto; created: boolean }> {
    const db = this.supabase.forUser(user.accessToken);

    const { data: klass, error: classError } = await db.from('classes').select('id').eq('id', classId).maybeSingle();
    if (classError) throw classError;
    if (!klass) throw new ApiError('class_not_found');

    const { data, error } = await db
      .from('logbooks')
      .insert({ class_id: classId, month: toDbMonth(month), status: 'draft' })
      .select(DETAIL_COLUMNS)
      .maybeSingle()
      .overrideTypes<LogbookDetailRow, { merge: false }>();
    if (error) {
      // One logbook per class per month: the one that is already open is returned.
      if (error.code === '23505') {
        const existing = await this.findLogbookByClassMonth(db, classId, month);
        return { logbook: toLogbookDetailDto(existing, user.role, []), created: false };
      }
      throw error;
    }
    if (!data) throw new ApiError('logbook_not_found');
    return { logbook: toLogbookDetailDto(data, user.role, []), created: true };
  }

  /**
   * Writes or rewrites the entry for one lesson. The entries trigger decides
   * whether the lesson may have an entry at all.
   */
  async saveEntry(user: AuthUser, logbookId: string, lessonId: string, entry: LogbookEntryInput): Promise<LogbookEntryDto> {
    const db = this.supabase.forUser(user.accessToken);

    const logbook = await this.findLogbook(db, logbookId);

    const { data: lesson, error: lessonError } = await db
      .from('lessons')
      .select('id, class_id, start_at, end_at')
      .eq('id', lessonId)
      .maybeSingle();
    if (lessonError) throw lessonError;
    if (!lesson) throw new ApiError('lesson_not_found');

    // An entry belongs to the lesson's own class and month. Checked here so a
    // rewrite is refused the same way a new entry is.
    if (lesson.class_id !== logbook.class_id) throw new ApiError('lesson_wrong_class');
    if (wibMonth(lesson.start_at) !== toApiMonth(logbook.month)) throw new ApiError('lesson_wrong_month');

    const values = {
      topic: entry.topic,
      activities: entry.activities,
      tutor_observation: entry.tutorObservation,
      future_recommendation: entry.futureRecommendation,
    };

    const { data: existing, error: existingError } = await db
      .from('logbook_entries')
      .select('id, logbook_id')
      .eq('lesson_id', lessonId)
      .maybeSingle();
    if (existingError) throw existingError;

    if (existing) {
      // One entry per lesson: an entry that lives in another logbook is never
      // rewritten from here.
      if (existing.logbook_id !== logbook.id) throw new ApiError('lesson_wrong_month');
      const { error } = await db.from('logbook_entries').update(values).eq('id', existing.id);
      if (error) throw error;
    } else {
      const { error } = await db
        .from('logbook_entries')
        .insert({ logbook_id: logbook.id, lesson_id: lessonId, ...values });
      if (error) throw error;
    }

    return {
      lesson: toLessonRef(lesson),
      topic: values.topic,
      activities: values.activities,
      tutorObservation: values.tutor_observation,
      futureRecommendation: values.future_recommendation,
    };
  }

  /** Removes an entry while the logbook is still editable. */
  async deleteEntry(user: AuthUser, logbookId: string, lessonId: string): Promise<null> {
    const { error } = await this.supabase
      .forUser(user.accessToken)
      .from('logbook_entries')
      .delete()
      .eq('logbook_id', logbookId)
      .eq('lesson_id', lessonId);
    if (error) throw error;
    return null;
  }

  /** Finalises the month and sends it to the admin. The database checks it. */
  async submit(user: AuthUser, id: string): Promise<LogbookDetailDto> {
    const { error } = await this.supabase.forUser(user.accessToken).rpc('submit_logbook', { p_logbook_id: id });
    if (error) throw error;
    return this.get(user, id);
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

  private async findLogbookByClassMonth(db: Db, classId: string, month: string): Promise<LogbookDetailRow> {
    const { data, error } = await db
      .from('logbooks')
      .select(DETAIL_COLUMNS)
      .eq('class_id', classId)
      .eq('month', toDbMonth(month))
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
