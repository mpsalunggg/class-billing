import { z } from 'zod';

export const MAX_PAGE_SIZE = 100;

/** `?page=&pageSize=` on paginated lists. Query strings arrive as text, hence the coercion. */
export const pageQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(MAX_PAGE_SIZE).default(20),
});

export type PageQuery = z.infer<typeof pageQuerySchema>;
