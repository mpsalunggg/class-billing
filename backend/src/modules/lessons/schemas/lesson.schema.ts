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

export const createLessonSchema = z
  .object({
    classId: idSchema,
    startAt: z.iso.datetime({ offset: true }),
    endAt: z.iso.datetime({ offset: true }),
  })
  .refine((body) => new Date(body.endAt) > new Date(body.startAt), {
    error: 'The lesson must end after it starts.',
    path: ['endAt'],
  });

export type ListLessonsQuery = z.infer<typeof listLessonsSchema>;
export type CancelLessonInput = z.infer<typeof cancelLessonSchema>;
export type CreateLessonInput = z.infer<typeof createLessonSchema>;
