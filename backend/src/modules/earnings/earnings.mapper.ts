import type { EarningsLessonRow, LogbookStatus } from './earnings-summary.js';

export interface EarningsLessonDto {
  lessonId: string;
  className: string;
  startAt: string;
  endAt: string;
  hours: number;
  logbook: { id: string; month: string; status: LogbookStatus };
  rate: number;
  amount: number;
}

export interface EarningsDto {
  tutorRate: number;
  summary: {
    earnedToDate: number;
    waitingForApproval: number;
  };
  lessons: EarningsLessonDto[];
}

export function toEarningsDto(summary: {
  tutorRate: number;
  earnedToDate: number;
  waitingForApproval: number;
  lessons: EarningsLessonRow[];
}): EarningsDto {
  return {
    tutorRate: summary.tutorRate,
    summary: {
      earnedToDate: summary.earnedToDate,
      waitingForApproval: summary.waitingForApproval,
    },
    lessons: summary.lessons,
  };
}
