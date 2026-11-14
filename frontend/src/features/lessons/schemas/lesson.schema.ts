import { z } from "zod"

/** A lesson the tutor schedules: a class, a day, and a start and end time in WIB. */
export const lessonSchema = z
  .object({
    classId: z.string().min(1, "Choose a class."),
    date: z.string().min(1, "Choose a date."),
    start: z.string().min(1, "Choose a start time."),
    end: z.string().min(1, "Choose an end time."),
  })
  .refine((values) => values.end > values.start, {
    error: "The lesson must end after it starts.",
    path: ["end"],
  })

export type LessonValues = z.infer<typeof lessonSchema>

/** Builds the ISO timestamps the API expects from a WIB date and time. */
export function toWibIso(date: string, time: string): string {
  return `${date}T${time}:00+07:00`
}
