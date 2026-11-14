import { Injectable } from '@nestjs/common';
import { ApiError } from '../../common/errors/api-error.js';
import type { AuthUser } from '../../common/types/auth-user.js';
import { SupabaseService } from '../../supabase/supabase.service.js';
import { type InvoiceDto, type InvoiceRow, toInvoiceDto } from './invoices.mapper.js';
import type { ListInvoicesQuery, VoidInvoiceInput } from './schemas/invoice.schema.js';

const INVOICE_COLUMNS = `
  id, number, hours, rate_snapshot, amount, status, created_at, paid_at, void_reason,
  paid_by_profile:profiles!invoices_paid_by_fkey(id, full_name),
  enrollment:enrollments(
    student:profiles!enrollments_student_id_fkey(id, full_name),
    class:classes(id, name)
  )
`;

@Injectable()
export class InvoicesService {
  constructor(private readonly supabase: SupabaseService) {}

  async list(user: AuthUser, { status }: ListInvoicesQuery): Promise<InvoiceDto[]> {
    let query = this.supabase
      .forUser(user.accessToken)
      .from('invoices')
      .select(INVOICE_COLUMNS)
      .order('created_at', { ascending: false });
    if (status) query = query.eq('status', status);

    const { data, error } = await query.overrideTypes<InvoiceRow[], { merge: false }>();
    if (error) throw error;
    return data.map(toInvoiceDto);
  }

  async get(user: AuthUser, id: string): Promise<InvoiceDto> {
    const { data, error } = await this.supabase
      .forUser(user.accessToken)
      .from('invoices')
      .select(INVOICE_COLUMNS)
      .eq('id', id)
      .maybeSingle()
      .overrideTypes<InvoiceRow, { merge: false }>();
    if (error) throw error;
    if (!data) throw new ApiError('invoice_not_found');
    return toInvoiceDto(data);
  }

  async markPaid(user: AuthUser, id: string): Promise<InvoiceDto> {
    const { error } = await this.supabase
      .forUser(user.accessToken)
      .rpc('mark_invoice_paid', { p_invoice_id: id });
    if (error) throw error;
    return this.get(user, id);
  }

  async void(user: AuthUser, id: string, { reason }: VoidInvoiceInput): Promise<InvoiceDto> {
    const { error } = await this.supabase
      .forUser(user.accessToken)
      .rpc('void_invoice', { p_invoice_id: id, p_reason: reason });
    if (error) throw error;
    return this.get(user, id);
  }
}
