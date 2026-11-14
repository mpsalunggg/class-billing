import { z } from "zod"

const amount = (label: string) =>
  z.number({ error: `Enter the ${label}.` }).nonnegative(`The ${label} can't be negative.`)

export const classSchema = z.object({
  name: z.string().trim().min(1, "Enter a class name."),
  tutorId: z.string().min(1, "Choose a tutor."),
  capacity: z.number({ error: "Enter a capacity." }).int("Use a whole number.").positive("At least 1 seat."),
  packageHours: z.number({ error: "Enter the package size." }).positive("More than 0 hours."),
  studentRate: amount("student rate"),
  tutorRate: amount("tutor rate"),
})

export type ClassValues = z.infer<typeof classSchema>
