import { Injectable } from '@nestjs/common';
import { type Page, pageRange, toPage } from '../../common/pagination/page.js';
import type { AuthUser } from '../../common/types/auth-user.js';
import { estimateRunOut } from '../../common/utils/run-out.js';
import { toNumber } from '../../common/utils/numbers.js';
import { hoursBetween } from '../../common/utils/wib.js';
import { SupabaseService } from '../../supabase/supabase.service.js';
import type { InvoiceDto } from '../invoices/invoices.mapper.js';
import { InvoicesService } from '../invoices/invoices.service.js';
import {
  type BalanceRow,
  type MyEnrollmentDto,
  type MyEnrollmentRow,
  type StudentDto,
  type StudentRow,
  toMyEnrollmentDto,
  toStudentDto,
} from './enrollments.mapper.js';
import type { EnrollInput, ListStudentsQuery } from './schemas/enrollment.schema.js';

export interface EnrollResult {
  enrollmentId: string;
  invoice: InvoiceDto;
}

@Injectable()
export class EnrollmentsService {
  constructor(
    private readonly supabase: SupabaseService,
    private readonly invoices: InvoicesService,
  ) {}

  // enroll_in_class locks the class row, so two students can't take the last seat.
  async enroll(
    user: AuthUser,
    { classId }: EnrollInput,
  ): Promise<EnrollResult> {
    const { data: invoice, error } = await this.supabase
      .forUser(user.accessToken)
      .rpc('enroll_in_class', { p_class_id: classId });
    if (error) throw error;
    return {
      enrollmentId: invoice.enrollment_id,
      invoice: await this.invoices.get(user, invoice.id),
    };
  }

  async mine(user: AuthUser): Promise<MyEnrollmentDto[]> {
    const db = this.supabase.forUser(user.accessToken);

    const { data: enrollments, error } = await db
      .from('enrollments')
      .select(
        'id, status, class:classes(id, name, tutor:profiles!classes_tutor_id_fkey(full_name))',
      )
      .eq('student_id', user.id)
      .in('status', ['pending', 'active'])
      .order('created_at')
      .overrideTypes<MyEnrollmentRow[], { merge: false }>();
    if (error) throw error;
    if (enrollments.length === 0) return [];

    // Lessons only come back while the student has schedule access (RLS), so a
    // pending seat or an empty package simply has no upcoming lessons here.
    const [balances, unpaid, upcoming] = await Promise.all([
      db
        .from('student_hour_balance')
        .select('enrollment_id, hours_bought, hours_used, hours_left'),
      this.invoices.unpaidMine(user),
      db
        .from('lessons')
        .select('class_id, start_at, end_at')
        .eq('status', 'scheduled')
        .gt('start_at', new Date().toISOString()),
    ]);
    if (balances.error) throw balances.error;
    if (upcoming.error) throw upcoming.error;

    const balanceFor = new Map(
      balances.data.map((b) => [b.enrollment_id, b as BalanceRow]),
    );

    return enrollments.map((row) => {
      const balance = balanceFor.get(row.id);
      // A student holds at most one enrollment per class.
      const openInvoice =
        unpaid.find((invoice) => invoice.class.id === row.class?.id) ?? null;

      const runOut =
        row.status === 'active'
          ? estimateRunOut(
              toNumber(balance?.hours_left),
              upcoming.data
                .filter((lesson) => lesson.class_id === row.class?.id)
                .map((lesson) => ({
                  startAt: lesson.start_at,
                  hours: hoursBetween(lesson.start_at, lesson.end_at),
                })),
            )
          : null;

      return toMyEnrollmentDto(row, balance, openInvoice, runOut);
    });
  }

  async students(
    user: AuthUser,
    page: ListStudentsQuery,
  ): Promise<Page<StudentDto>> {
    const db = this.supabase.forUser(user.accessToken);

    const students = toPage(
      await db
        .from('profiles')
        .select(
          `id, full_name, email,
           enrollments!enrollments_student_id_fkey(id, class_id, status, class:classes(name))`,
          { count: 'exact' },
        )
        .eq('role', 'student')
        .order('full_name')
        .order('id')
        .range(...pageRange(page))
        .overrideTypes<StudentRow[], { merge: false }>(),
      page,
    );

    // Hours only for the enrollments on this page.
    const enrollmentIds = students.items.flatMap((row) =>
      row.enrollments.map((e) => e.id),
    );
    const balances =
      enrollmentIds.length === 0
        ? []
        : await db
            .from('student_hour_balance')
            .select('enrollment_id, hours_bought, hours_used, hours_left')
            .in('enrollment_id', enrollmentIds)
            .then(({ data, error }) => {
              if (error) throw error;
              return data;
            });

    const byEnrollment = new Map<string, BalanceRow>(
      balances
        .filter((b) => b.enrollment_id)
        .map((b) => [b.enrollment_id as string, b]),
    );
    return students.map((row) => toStudentDto(row, byEnrollment));
  }

  async renew(user: AuthUser, enrollmentId: string): Promise<InvoiceDto> {
    const { data: invoice, error } = await this.supabase
      .forUser(user.accessToken)
      .rpc('create_renewal_invoice', { p_enrollment_id: enrollmentId });
    if (error) throw error;
    return this.invoices.get(user, invoice.id);
  }
}
