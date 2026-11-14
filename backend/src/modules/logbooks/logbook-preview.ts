export interface PreviewLesson {
  id: string;
  hours: number;
}

export interface EarningsPreview {
  lessons: number;
  hours: number;
  tutorRate: number;
  /** What approving now adds: lessons not paid before, at today's rate. */
  total: number;
  /** Lessons already paid by an earlier approval; they won't be paid again. */
  alreadyEarned: number;
}

export function computeEarningsPreview(
  lessons: PreviewLesson[],
  tutorRate: number,
  earnedLessonIds: ReadonlySet<string>,
): EarningsPreview {
  const unpaid = lessons.filter((lesson) => !earnedLessonIds.has(lesson.id));
  const hours = lessons.reduce((sum, lesson) => sum + lesson.hours, 0);
  const unpaidHours = unpaid.reduce((sum, lesson) => sum + lesson.hours, 0);

  return {
    lessons: lessons.length,
    hours,
    tutorRate,
    total: Math.round(unpaidHours * tutorRate),
    alreadyEarned: lessons.length - unpaid.length,
  };
}
