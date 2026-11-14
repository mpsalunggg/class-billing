import type { Role } from '../../common/types/auth-user.js';
import { hoursBetween } from '../../common/utils/wib.js';
import type { Database } from '../../database/database.types.js';

type LogbookStatus = Database['public']['Enums']['logbook_status'];

export interface LessonRefDto {
  id: string;
  startAt: string;
  endAt: string;
  hours: number;
}

export interface LogbookSummaryDto {
  id: string;
  class: { id: string; name: string };
  month: string;
  status: LogbookStatus;
  entryCount: number;
  /** Admins and tutors only. */
  reviewNote?: string | null;
}

export interface LogbookEntryDto {
  lesson: LessonRefDto;
  topic: string;
  activities: string;
  tutorObservation: string;
  futureRecommendation: string;
}

export interface LogbookDetailDto {
  id: string;
  class: { id: string; name: string };
  tutor: { id: string; fullName: string };
  month: string;
  status: LogbookStatus;
  entries: LogbookEntryDto[];
  /** Admins and tutors only. */
  reviewNote?: string | null;
  /** Admins and tutors only: finished lessons of the month without an entry. */
  lessonsWithoutEntry?: LessonRefDto[];
}

export interface LessonRefRow {
  id: string;
  start_at: string;
  end_at: string;
}

export interface LogbookSummaryRow {
  id: string;
  month: string;
  status: LogbookStatus;
  review_note: string | null;
  class: { id: string; name: string } | null;
  entries: { count: number }[];
}

export interface LogbookDetailRow {
  id: string;
  class_id: string;
  month: string;
  status: LogbookStatus;
  review_note: string | null;
  class: { id: string; name: string; tutor: { id: string; full_name: string } | null } | null;
  entries: {
    topic: string;
    activities: string;
    tutor_observation: string;
    future_recommendation: string;
    lesson: LessonRefRow | null;
  }[];
}

/** DB stores the first day of the month; the API speaks "YYYY-MM". */
export const toApiMonth = (date: string) => date.slice(0, 7);
export const toDbMonth = (month: string) => `${month}-01`;

export function toLessonRef(row: LessonRefRow): LessonRefDto {
  return { id: row.id, startAt: row.start_at, endAt: row.end_at, hours: hoursBetween(row.start_at, row.end_at) };
}

export function toLogbookSummaryDto(row: LogbookSummaryRow, role: Role): LogbookSummaryDto {
  const dto: LogbookSummaryDto = {
    id: row.id,
    class: { id: row.class?.id ?? '', name: row.class?.name ?? '' },
    month: toApiMonth(row.month),
    status: row.status,
    entryCount: row.entries[0]?.count ?? 0,
  };
  if (role !== 'student') dto.reviewNote = row.review_note;
  return dto;
}

export function toLogbookDetailDto(
  row: LogbookDetailRow,
  role: Role,
  lessonsWithoutEntry: LessonRefRow[],
): LogbookDetailDto {
  const entries = row.entries
    .filter((entry) => entry.lesson)
    .map((entry) => ({
      lesson: toLessonRef(entry.lesson as LessonRefRow),
      topic: entry.topic,
      activities: entry.activities,
      tutorObservation: entry.tutor_observation,
      futureRecommendation: entry.future_recommendation,
    }))
    .sort((a, b) => a.lesson.startAt.localeCompare(b.lesson.startAt));

  const dto: LogbookDetailDto = {
    id: row.id,
    class: { id: row.class?.id ?? '', name: row.class?.name ?? '' },
    tutor: { id: row.class?.tutor?.id ?? '', fullName: row.class?.tutor?.full_name ?? '' },
    month: toApiMonth(row.month),
    status: row.status,
    entries,
  };
  if (role !== 'student') {
    dto.reviewNote = row.review_note;
    dto.lessonsWithoutEntry = lessonsWithoutEntry.map(toLessonRef);
  }
  return dto;
}
