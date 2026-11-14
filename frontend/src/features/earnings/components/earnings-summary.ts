import type { EarningsLesson } from "../api/earnings.api"

export interface EarningsGroup {
  logbookId: string
  month: string
  status: EarningsLesson["logbook"]["status"]
  lessons: EarningsLesson[]
  hours: number
  amount: number
  rate: number
}

/** Groups the lessons by the logbook that pays for them, newest logbook first. */
export function groupByLogbook(lessons: EarningsLesson[]): EarningsGroup[] {
  const groups = new Map<string, EarningsGroup>()

  for (const lesson of lessons) {
    const group = groups.get(lesson.logbook.id)
    if (group) {
      group.lessons.push(lesson)
      group.hours += lesson.hours
      group.amount += lesson.amount
      continue
    }
    groups.set(lesson.logbook.id, {
      logbookId: lesson.logbook.id,
      month: lesson.logbook.month,
      status: lesson.logbook.status,
      lessons: [lesson],
      hours: lesson.hours,
      amount: lesson.amount,
      rate: lesson.rate,
    })
  }

  return [...groups.values()].sort((a, b) => b.month.localeCompare(a.month))
}
