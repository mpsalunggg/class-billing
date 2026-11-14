import { z } from 'zod';
import { idSchema } from '../../../common/schemas/id.schema.js';
import { monthSchema } from '../../../common/schemas/month.schema.js';

export const listLessonsSchema = z.object({
  classId: idSchema.optional(),
  month: monthSchema.optional(),
});

export const cancelLessonSchema = z.object({
  reason: z.string().trim().min(1, 'Give a reason.').max(500),
});

export type ListLessonsQuery = z.infer<typeof listLessonsSchema>;
export type CancelLessonInput = z.infer<typeof cancelLessonSchema>;
