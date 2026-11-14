import { Injectable } from '@nestjs/common';
import type { AuthUser } from '../../common/types/auth-user.js';
import { toNumber } from '../../common/utils/numbers.js';
import { hoursBetween, wibMonth, wibMonthRange } from '../../common/utils/wib.js';
import { type Db, SupabaseService } from '../../supabase/supabase.service.js';
import { formatInvoiceNumber } from '../invoices/invoices.mapper.js';
import { toApiMonth } from '../logbooks/logbooks.mapper.js';
import {
  type AttentionItem,
  type ClassProfitDto,
  type DashboardDto,
  type DashboardStats,
  sortAttention,
} from './dashboard.mapper.js';
import { estimateRunOut } from '../../common/utils/run-out.js';

const DAY_MS = 86_400_000;

@Injectable()
export class DashboardService {
  constructor(private readonly supabase: SupabaseService) {}

  async get(user: AuthUser): Promise<DashboardDto> {
    const db = this.supabase.forUser(user.accessToken);
    const now = new Date();
    const month = wibMonth(now);

    const [unpaid, enrollments, classes, lessons, financials, logbooks, lowHours] = await Promise.all([
      this.unpaidInvoices(db),
      this.enrollmentStatuses(db),
      this.classes(db),
      this.lessonsIn(db, month),
      this.financials(db),
      this.submittedLogbooks(db),
      this.lowHours(db, now),
    ]);

    const doneLessons = lessons.filter((lesson) => new Date(lesson.end_at) <= now);
    const tutorNames = new Map(classes.map((c) => [c.id, c.tutor?.full_name ?? '']));

    const stats: DashboardStats = {
      unpaidInvoices: {
        count: unpaid.length,
        amount: unpaid.reduce((sum, invoice) => sum + toNumber(invoice.amount), 0),
        oldestDays: unpaid.length ? Math.floor((now.getTime() - new Date(unpaid[0].created_at).getTime()) / DAY_MS) : 0,
      },
      students: {
        active: enrollments.filter((e) => e.status === 'active').length,
        pending: enrollments.filter((e) => e.status === 'pending').length,
        seats: classes.reduce((sum, c) => sum + c.capacity, 0),
      },
      lessonsThisMonth: {
        done: doneLessons.length,
        total: lessons.length,
        hoursTaught: doneLessons.reduce((sum, l) => sum + hoursBetween(l.start_at, l.end_at), 0),
      },
      marginToDate: financials.reduce((sum, row) => sum + toNumber(row.margin), 0),
    };

    const attention: AttentionItem[] = [
      ...logbooks.map(
        (logbook): AttentionItem => ({
          type: 'logbook_submitted',
          logbookId: logbook.id,
          className: logbook.class?.name ?? '',
          tutorName: logbook.class?.tutor?.full_name ?? '',
          month: toApiMonth(logbook.month),
        }),
      ),
      ...unpaid.map(
        (invoice): AttentionItem => ({
          type: 'invoice_unpaid',
          invoiceId: invoice.id,
          number: formatInvoiceNumber(invoice.number),
          studentName: invoice.enrollment?.student?.full_name ?? '',
          amount: toNumber(invoice.amount),
          issuedAt: invoice.created_at,
        }),
      ),
      ...lowHours,
    ];

    const classProfit: ClassProfitDto[] = financials.map((row) => ({
      classId: row.class_id ?? '',
      name: row.name ?? '',
      tutorName: tutorNames.get(row.class_id ?? '') ?? '',
      paidIn: toNumber(row.paid_in),
      tutorEarned: toNumber(row.tutor_earned),
      margin: toNumber(row.margin),
    }));

    return { month, stats, attention: sortAttention(attention), classes: classProfit };
  }

  private async unpaidInvoices(db: Db) {
    const { data, error } = await db
      .from('invoices')
      .select('id, number, amount, created_at, enrollment:enrollments(student:profiles!enrollments_student_id_fkey(full_name))')
      .eq('status', 'unpaid')
      .order('created_at')
      .overrideTypes<
        {
          id: string;
          number: number;
          amount: number | string;
          created_at: string;
          enrollment: { student: { full_name: string } | null } | null;
        }[],
        { merge: false }
      >();
    if (error) throw error;
    return data;
  }

  private async enrollmentStatuses(db: Db) {
    const { data, error } = await db.from('enrollments').select('status');
    if (error) throw error;
    return data;
  }

  private async classes(db: Db) {
    const { data, error } = await db
      .from('classes')
      .select('id, capacity, tutor:profiles!classes_tutor_id_fkey(full_name)')
      .overrideTypes<{ id: string; capacity: number; tutor: { full_name: string } | null }[], { merge: false }>();
    if (error) throw error;
    return data;
  }

  private async lessonsIn(db: Db, month: string) {
    const { start, end } = wibMonthRange(month);
    const { data, error } = await db
      .from('lessons')
      .select('start_at, end_at')
      .eq('status', 'scheduled')
      .gte('start_at', start)
      .lt('start_at', end);
    if (error) throw error;
    return data;
  }

  private async financials(db: Db) {
    const { data, error } = await db.from('class_financials').select('class_id, name, paid_in, tutor_earned, margin');
    if (error) throw error;
    return data;
  }

  private async submittedLogbooks(db: Db) {
    const { data, error } = await db
      .from('logbooks')
      .select('id, month, class:classes(name, tutor:profiles!classes_tutor_id_fkey(full_name))')
      .eq('status', 'submitted')
      .order('month')
      .overrideTypes<
        { id: string; month: string; class: { name: string; tutor: { full_name: string } | null } | null }[],
        { merge: false }
      >();
    if (error) throw error;
    return data;
  }

  // Active students whose scheduled lessons ahead use up their hours.
  private async lowHours(db: Db, now: Date): Promise<AttentionItem[]> {
    const [balances, active, upcoming] = await Promise.all([
      db.from('student_hour_balance').select('enrollment_id, class_id, hours_left'),
      db
        .from('enrollments')
        .select('id, student:profiles!enrollments_student_id_fkey(full_name)')
        .eq('status', 'active')
        .overrideTypes<{ id: string; student: { full_name: string } | null }[], { merge: false }>(),
      db
        .from('lessons')
        .select('class_id, start_at, end_at')
        .eq('status', 'scheduled')
        .gt('start_at', now.toISOString()),
    ]);
    if (balances.error) throw balances.error;
    if (active.error) throw active.error;
    if (upcoming.error) throw upcoming.error;

    const names = new Map(active.data.map((e) => [e.id, e.student?.full_name ?? '']));

    return balances.data.flatMap((balance): AttentionItem[] => {
      if (!balance.enrollment_id || !names.has(balance.enrollment_id)) return [];
      const hoursLeft = toNumber(balance.hours_left);
      const lessons = upcoming.data
        .filter((lesson) => lesson.class_id === balance.class_id)
        .map((lesson) => ({ startAt: lesson.start_at, hours: hoursBetween(lesson.start_at, lesson.end_at) }));

      const { low, runsOutOn } = estimateRunOut(hoursLeft, lessons);
      if (!low) return [];
      return [
        {
          type: 'hours_low',
          enrollmentId: balance.enrollment_id,
          studentName: names.get(balance.enrollment_id) ?? '',
          hoursLeft,
          runsOutOn,
        },
      ];
    });
  }
}
