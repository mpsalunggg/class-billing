import { z } from 'zod';

export const listInvoicesSchema = z.object({
  status: z.enum(['unpaid', 'paid', 'void']).optional(),
});

export const voidInvoiceSchema = z.object({
  reason: z.string().trim().min(1, 'Give a reason.').max(500),
});

export type ListInvoicesQuery = z.infer<typeof listInvoicesSchema>;
export type VoidInvoiceInput = z.infer<typeof voidInvoiceSchema>;
