import { z } from 'zod';
import { idSchema } from '../../../common/schemas/id.schema.js';
import { monthSchema } from '../../../common/schemas/month.schema.js';
import { pageQuerySchema } from '../../../common/schemas/page.schema.js';

export const listLogbooksSchema = pageQuerySchema.extend({
  classId: idSchema.optional(),
  month: monthSchema.optional(),
  status: z.enum(['draft', 'submitted', 'changes_requested', 'approved']).optional(),
});

export const requestChangesSchema = z.object({
  note: z.string().trim().min(1, 'Say what needs fixing.').max(2000),
});

export const createLogbookSchema = z.object({
  classId: idSchema,
  month: monthSchema,
});

export const logbookEntrySchema = z.object({
  topic: z.string().trim().min(1, 'Say what the lesson covered.').max(500),
  activities: z.string().trim().min(1, 'Say what you did in class.').max(2000),
  tutorObservation: z.string().trim().min(1, 'Say how the group did.').max(2000),
  futureRecommendation: z.string().trim().min(1, 'Say what comes next.').max(2000),
});

export type ListLogbooksQuery = z.infer<typeof listLogbooksSchema>;
export type RequestChangesInput = z.infer<typeof requestChangesSchema>;
export type CreateLogbookInput = z.infer<typeof createLogbookSchema>;
export type LogbookEntryInput = z.infer<typeof logbookEntrySchema>;
