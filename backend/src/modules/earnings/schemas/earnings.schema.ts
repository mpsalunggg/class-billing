import { z } from 'zod';
import { idSchema } from '../../../common/schemas/id.schema.js';

export const listEarningsSchema = z.object({
  tutorId: idSchema.optional(),
});

export type ListEarningsQuery = z.infer<typeof listEarningsSchema>;
