import { Injectable } from '@nestjs/common';
import { ApiError } from '../../common/errors/api-error.js';
import type { AuthUser } from '../../common/types/auth-user.js';
import { wibMonthRange } from '../../common/utils/wib.js';
import { SupabaseService } from '../../supabase/supabase.service.js';
import { type LessonDto, type LessonRow, toLessonDto } from './lessons.mapper.js';
import type { CancelLessonInput, CreateLessonInput, ListLessonsQuery } from './schemas/lesson.schema.js';

const LESSON_COLUMNS = `
  id, class_id, start_at, end_at, status, cancel_reason,
  class:classes(name),
  tutor:profiles!lessons_tutor_id_fkey(id, full_name),
  entry:logbook_entries(id)
`;

@Injectable()
export class LessonsService {
  constructor(private readonly supabase: SupabaseService) {}

  async list(user: AuthUser, { classId, month }: ListLessonsQuery): Promise<LessonDto[]> {
    let query = this.supabase
      .forUser(user.accessToken)
      .from('lessons')
      .select(LESSON_COLUMNS)
      .order('start_at');
    if (classId) query = query.eq('class_id', classId);
    if (month) {
      const { start, end } = wibMonthRange(month);
      query = query.gte('start_at', start).lt('start_at', end);
    }

    const { data, error } = await query.overrideTypes<LessonRow[], { merge: false }>();
    if (error) throw error;
    return data.map((row) => toLessonDto(row, user.role));
  }

  // A tutor schedules a lesson in one of their own classes. The overlap
  // constraint and the lessons trigger reject anything the rules don't allow.
  async schedule(user: AuthUser, { classId, startAt, endAt }: CreateLessonInput): Promise<LessonDto> {
    const db = this.supabase.forUser(user.accessToken);

    const { data: klass, error: classError } = await db
      .from('classes')
      .select('id, tutor_id')
      .eq('id', classId)
      .maybeSingle();
    if (classError) throw classError;
    // A class of another tutor is hidden by the row rules, so the check below
    // only sees the tutor's own classes. Either way the database decides: the
    // lessons trigger refuses a lesson whose class is not taught by the tutor
    // who teaches it.
    if (klass && klass.tutor_id !== user.id) throw new ApiError('lesson_tutor_mismatch');

    const { data, error } = await db
      .from('lessons')
      .insert({ class_id: classId, tutor_id: user.id, start_at: startAt, end_at: endAt, status: 'scheduled' })
      .select(LESSON_COLUMNS)
      .maybeSingle()
      .overrideTypes<LessonRow, { merge: false }>();
    if (error) {
      // The class is missing or belongs to another tutor: the lessons trigger
      // refuses it.
      if (error.code === '23503') throw new ApiError('class_not_found');
      throw error;
    }
    if (!data) throw new ApiError('lesson_not_found');
    return toLessonDto(data, user.role);
  }

  // The lessons trigger rejects lessons that have started or were already cancelled.
  async cancel(user: AuthUser, id: string, { reason }: CancelLessonInput): Promise<LessonDto> {
    const { data, error } = await this.supabase
      .forUser(user.accessToken)
      .from('lessons')
      .update({ status: 'cancelled', cancel_reason: reason })
      .eq('id', id)
      .select(LESSON_COLUMNS)
      .maybeSingle()
      .overrideTypes<LessonRow, { merge: false }>();
    if (error) throw error;
    if (!data) throw new ApiError('lesson_not_found');
    return toLessonDto(data, user.role);
  }
}
