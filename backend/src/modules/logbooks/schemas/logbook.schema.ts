import { z } from 'zod';
import { idSchema } from '../../../common/schemas/id.schema.js';
import { monthSchema } from '../../../common/schemas/month.schema.js';

export const listLogbooksSchema = z.object({
  classId: idSchema.optional(),
  month: monthSchema.optional(),
  status: z.enum(['draft', 'submitted', 'changes_requested', 'approved']).optional(),
});

export const requestChangesSchema = z.object({
  note: z.string().trim().min(1, 'Say what needs fixing.').max(2000),
});

export type ListLogbooksQuery = z.infer<typeof listLogbooksSchema>;
export type RequestChangesInput = z.infer<typeof requestChangesSchema>;
