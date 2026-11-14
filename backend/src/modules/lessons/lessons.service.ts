import { Injectable } from '@nestjs/common';
import { ApiError } from '../../common/errors/api-error.js';
import type { AuthUser } from '../../common/types/auth-user.js';
import { wibMonthRange } from '../../common/utils/wib.js';
import { SupabaseService } from '../../supabase/supabase.service.js';
import { type LessonDto, type LessonRow, toLessonDto } from './lessons.mapper.js';
import type { CancelLessonInput, ListLessonsQuery } from './schemas/lesson.schema.js';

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
