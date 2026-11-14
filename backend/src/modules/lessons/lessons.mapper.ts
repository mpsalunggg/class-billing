import type { Role } from '../../common/types/auth-user.js';
import { hoursBetween } from '../../common/utils/wib.js';
import type { Database } from '../../database/database.types.js';

type LessonStatus = Database['public']['Enums']['lesson_status'];

export interface LessonDto {
  id: string;
  classId: string;
  className: string;
  tutor: { id: string; fullName: string };
  startAt: string;
  endAt: string;
  hours: number;
  status: LessonStatus;
  cancelReason: string | null;
  hasEnded: boolean;
  /** Admins and tutors only. */
  hasEntry?: boolean;
}

export interface LessonRow {
  id: string;
  class_id: string;
  start_at: string;
  end_at: string;
  status: LessonStatus;
  cancel_reason: string | null;
  class: { name: string } | null;
  tutor: { id: string; full_name: string } | null;
  // One-to-one (logbook_entries.lesson_id is unique), so PostgREST returns an object or null.
  entry: { id: string } | null;
}

export function toLessonDto(row: LessonRow, role: Role, now = new Date()): LessonDto {
  const dto: LessonDto = {
    id: row.id,
    classId: row.class_id,
    className: row.class?.name ?? '',
    tutor: { id: row.tutor?.id ?? '', fullName: row.tutor?.full_name ?? '' },
    startAt: row.start_at,
    endAt: row.end_at,
    hours: hoursBetween(row.start_at, row.end_at),
    status: row.status,
    cancelReason: row.cancel_reason,
    hasEnded: new Date(row.end_at) <= now,
  };
  if (role !== 'student') dto.hasEntry = row.entry !== null;
  return dto;
}
