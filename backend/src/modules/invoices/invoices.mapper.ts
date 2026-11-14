import { toNumber } from '../../common/utils/numbers.js';
import type { Database } from '../../database/database.types.js';

type InvoiceStatus = Database['public']['Enums']['invoice_status'];

interface Ref {
  id: string;
  fullName: string;
}

export interface InvoiceDto {
  id: string;
  number: string;
  student: Ref;
  class: { id: string; name: string };
  hours: number;
  rate: number;
  amount: number;
  status: InvoiceStatus;
  issuedAt: string;
  paidAt: string | null;
  paidBy: Ref | null;
  voidReason: string | null;
}

/** A student's own invoice: no `student`, it's always them. */
export type MyInvoiceDto = Omit<InvoiceDto, 'student'>;

export interface InvoiceRow {
  id: string;
  number: number;
  hours: number | string;
  rate_snapshot: number | string;
  amount: number | string;
  status: InvoiceStatus;
  created_at: string;
  paid_at: string | null;
  void_reason: string | null;
  paid_by_profile: { id: string; full_name: string } | null;
  enrollment: {
    student: { id: string; full_name: string } | null;
    class: { id: string; name: string } | null;
  } | null;
}

export function formatInvoiceNumber(number: number): string {
  return `INV-${String(number).padStart(4, '0')}`;
}

export function toInvoiceDto(row: InvoiceRow): InvoiceDto {
  const student = row.enrollment?.student;
  const cls = row.enrollment?.class;
  return {
    id: row.id,
    number: formatInvoiceNumber(row.number),
    student: { id: student?.id ?? '', fullName: student?.full_name ?? '' },
    class: { id: cls?.id ?? '', name: cls?.name ?? '' },
    hours: toNumber(row.hours),
    rate: toNumber(row.rate_snapshot),
    amount: toNumber(row.amount),
    status: row.status,
    issuedAt: row.created_at,
    paidAt: row.paid_at,
    paidBy: row.paid_by_profile ? { id: row.paid_by_profile.id, fullName: row.paid_by_profile.full_name } : null,
    voidReason: row.void_reason,
  };
}

export function toMyInvoiceDto(row: InvoiceRow): MyInvoiceDto {
  const { student: _student, ...invoice } = toInvoiceDto(row);
  return invoice;
}
