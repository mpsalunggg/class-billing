import { z } from "zod"

const text = (label: string) => z.string().trim().min(1, `Write the ${label}.`)

/** What a tutor writes about one finished lesson. */
export const entrySchema = z.object({
  topic: text("topic"),
  activities: text("activities"),
  tutorObservation: text("tutor observation"),
  futureRecommendation: text("future recommendation"),
})

export type EntryValues = z.infer<typeof entrySchema>
