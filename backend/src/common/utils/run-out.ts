import { wibDate } from './wib.js';

export interface UpcomingLesson {
  startAt: string;
  hours: number;
}

export interface RunOut {
  /** True when the scheduled lessons ahead use up the hours left (or none are left). */
  low: boolean;
  /** WIB date of the last lesson the remaining hours cover; null if no hours are left. */
  runsOutOn: string | null;
  /** How many upcoming lessons the remaining hours cover. */
  lessonsCovered: number;
}

export function estimateRunOut(hoursLeft: number, upcoming: UpcomingLesson[]): RunOut {
  if (hoursLeft <= 0) return { low: true, runsOutOn: null, lessonsCovered: 0 };

  const lessons = [...upcoming].sort((a, b) => a.startAt.localeCompare(b.startAt));
  let used = 0;
  let lastCovered: UpcomingLesson | null = null;
  let lessonsCovered = 0;

  for (const lesson of lessons) {
    if (used >= hoursLeft) break;
    used += lesson.hours;
    lastCovered = lesson;
    lessonsCovered += 1;
  }

  if (used < hoursLeft || !lastCovered) return { low: false, runsOutOn: null, lessonsCovered };
  return { low: true, runsOutOn: wibDate(lastCovered.startAt), lessonsCovered };
}
