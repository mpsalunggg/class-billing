import { z } from 'zod';
import { pageQuerySchema } from '../../../common/schemas/page.schema.js';

export const listInvoicesSchema = pageQuerySchema.extend({
  status: z.enum(['unpaid', 'paid', 'void']).optional(),
});

export const listMyInvoicesSchema = pageQuerySchema;

export const voidInvoiceSchema = z.object({
  reason: z.string().trim().min(1, 'Give a reason.').max(500),
});

export type ListInvoicesQuery = z.infer<typeof listInvoicesSchema>;
export type ListMyInvoicesQuery = z.infer<typeof listMyInvoicesSchema>;
export type VoidInvoiceInput = z.infer<typeof voidInvoiceSchema>;
