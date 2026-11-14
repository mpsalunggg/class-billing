export type LogbookStatus = 'draft' | 'submitted' | 'changes_requested' | 'approved';

export interface EarningsClass {
  id: string;
  name: string;
  tutorRate: number;
}

export interface EarningsLesson {
  id: string;
  classId: string;
  startAt: string;
  endAt: string;
  hours: number;
}

export interface EarningsLogbook {
  id: string;
  month: string;
  status: LogbookStatus;
  classId: string;
  lessons: EarningsLesson[];
}

/** What approving a logbook paid for one lesson, at the rate locked in then. */
export interface ApprovedEarning {
  lessonId: string;
  rate: number;
  amount: number;
}

export interface EarningsLessonRow {
  lessonId: string;
  className: string;
  startAt: string;
  endAt: string;
  hours: number;
  logbook: { id: string; month: string; status: LogbookStatus };
  rate: number;
  amount: number;
}

export interface EarningsSummary {
  tutorRate: number;
  earnedToDate: number;
  waitingForApproval: number;
  lessons: EarningsLessonRow[];
}

export interface EarningsInput {
  classes: EarningsClass[];
  logbooks: EarningsLogbook[];
  /** One row per lesson of an approved logbook. */
  earnings: ApprovedEarning[];
}

/**
 * Adds up what a tutor earned and what is still waiting for approval.
 *
 * Approved lessons are paid at the rate locked in when the logbook was
 * approved. Lessons in a submitted logbook are worth today's rate, because
 * that is what they will be paid at if the admin approves them now.
 */
export function buildEarnings({ classes, logbooks, earnings }: EarningsInput): EarningsSummary {
  const classById = new Map(classes.map((klass) => [klass.id, klass]));
  const earningByLesson = new Map(earnings.map((earning) => [earning.lessonId, earning]));

  const rows: (EarningsLessonRow & { classId: string })[] = [];
  let waitingForApproval = 0;

  for (const logbook of logbooks) {
    if (logbook.status !== 'approved' && logbook.status !== 'submitted') continue;

    const klass = classById.get(logbook.classId);
    const className = klass?.name ?? '';
    const currentRate = klass?.tutorRate ?? 0;

    for (const lesson of logbook.lessons) {
      const approved = earningByLesson.get(lesson.id);
      const isApproved = logbook.status === 'approved';

      // Approved lessons are paid at the locked-in rate; the current rate is
      // only a fallback for an approved lesson without an earnings row.
      const rate = isApproved ? (approved?.rate ?? currentRate) : currentRate;
      const amount = isApproved ? (approved?.amount ?? Math.round(lesson.hours * rate)) : Math.round(lesson.hours * rate);

      if (!isApproved) waitingForApproval += amount;

      rows.push({
        lessonId: lesson.id,
        classId: logbook.classId,
        className,
        startAt: lesson.startAt,
        endAt: lesson.endAt,
        hours: lesson.hours,
        logbook: { id: logbook.id, month: logbook.month, status: logbook.status },
        rate,
        amount,
      });
    }
  }

  rows.sort((a, b) => b.startAt.localeCompare(a.startAt));

  return {
    tutorRate: pickTutorRate(classes, rows),
    earnedToDate: earnings.reduce((sum, earning) => sum + earning.amount, 0),
    waitingForApproval,
    lessons: rows.map(({ classId: _classId, ...row }) => row),
  };
}

/** The rate in force now: the class of the most recent lesson, else the first class. */
function pickTutorRate(classes: EarningsClass[], rows: (EarningsLessonRow & { classId: string })[]): number {
  if (rows.length > 0) {
    const latest = classes.find((klass) => klass.id === rows[0].classId);
    if (latest) return latest.tutorRate;
  }
  return classes[0]?.tutorRate ?? 0;
}
