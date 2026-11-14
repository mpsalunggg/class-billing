import { z } from 'zod';
import { idSchema } from '../../../common/schemas/id.schema.js';

const rupiah = z.number().nonnegative().max(1_000_000_000);

export const createClassSchema = z.object({
  name: z.string().trim().min(1, 'Enter a class name.').max(120),
  tutorId: idSchema,
  capacity: z.int().positive('Capacity must be at least 1.').max(500),
  packageHours: z.number().positive('Package must be more than 0 hours.').max(1000),
  studentRate: rupiah,
  tutorRate: rupiah,
});

export const updateClassSchema = createClassSchema
  .partial()
  .refine((body) => Object.keys(body).length > 0, { message: 'Change at least one field.' });

export type CreateClassInput = z.infer<typeof createClassSchema>;
export type UpdateClassInput = z.infer<typeof updateClassSchema>;
