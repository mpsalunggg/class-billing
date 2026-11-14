export interface DashboardStats {
  unpaidInvoices: { count: number; amount: number; oldestDays: number };
  students: { active: number; pending: number; seats: number };
  lessonsThisMonth: { done: number; total: number; hoursTaught: number };
  marginToDate: number;
}

export type AttentionItem =
  | { type: 'logbook_submitted'; logbookId: string; className: string; tutorName: string; month: string }
  | { type: 'invoice_unpaid'; invoiceId: string; number: string; studentName: string; amount: number; issuedAt: string }
  | { type: 'hours_low'; enrollmentId: string; studentName: string; hoursLeft: number; runsOutOn: string | null };

export interface ClassProfitDto {
  classId: string;
  name: string;
  tutorName: string;
  paidIn: number;
  tutorEarned: number;
  margin: number;
}

export interface DashboardDto {
  month: string;
  stats: DashboardStats;
  attention: AttentionItem[];
  classes: ClassProfitDto[];
}

const ATTENTION_ORDER: AttentionItem['type'][] = ['logbook_submitted', 'invoice_unpaid', 'hours_low'];

/** What blocks someone else comes first: logbooks to review, then unpaid invoices, then low hours. */
export function sortAttention(items: AttentionItem[]): AttentionItem[] {
  return [...items].sort((a, b) => ATTENTION_ORDER.indexOf(a.type) - ATTENTION_ORDER.indexOf(b.type));
}
