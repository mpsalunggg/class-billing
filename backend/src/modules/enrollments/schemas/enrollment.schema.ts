import { z } from 'zod';
import { idSchema } from '../../../common/schemas/id.schema.js';
import { pageQuerySchema } from '../../../common/schemas/page.schema.js';

export const enrollSchema = z.object({
  classId: idSchema,
});

export const listStudentsSchema = pageQuerySchema;

export type EnrollInput = z.infer<typeof enrollSchema>;
export type ListStudentsQuery = z.infer<typeof listStudentsSchema>;
