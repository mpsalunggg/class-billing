import { Injectable } from '@nestjs/common';
import type { AuthUser } from '../../common/types/auth-user.js';
import { SupabaseService } from '../../supabase/supabase.service.js';
import type { InvoiceDto } from '../invoices/invoices.mapper.js';
import { InvoicesService } from '../invoices/invoices.service.js';
import { type BalanceRow, type StudentDto, type StudentRow, toStudentDto } from './enrollments.mapper.js';

@Injectable()
export class EnrollmentsService {
  constructor(
    private readonly supabase: SupabaseService,
    private readonly invoices: InvoicesService,
  ) {}

  async students(user: AuthUser): Promise<StudentDto[]> {
    const db = this.supabase.forUser(user.accessToken);

    const [students, balances] = await Promise.all([
      db
        .from('profiles')
        .select(
          `id, full_name, email,
           enrollments!enrollments_student_id_fkey(id, class_id, status, class:classes(name))`,
        )
        .eq('role', 'student')
        .order('full_name')
        .overrideTypes<StudentRow[], { merge: false }>(),
      db.from('student_hour_balance').select('enrollment_id, hours_bought, hours_used, hours_left'),
    ]);
    if (students.error) throw students.error;
    if (balances.error) throw balances.error;

    const byEnrollment = new Map<string, BalanceRow>(
      balances.data.filter((b) => b.enrollment_id).map((b) => [b.enrollment_id as string, b]),
    );
    return students.data.map((row) => toStudentDto(row, byEnrollment));
  }

  async renew(user: AuthUser, enrollmentId: string): Promise<InvoiceDto> {
    const { data: invoice, error } = await this.supabase
      .forUser(user.accessToken)
      .rpc('create_renewal_invoice', { p_enrollment_id: enrollmentId });
    if (error) throw error;
    return this.invoices.get(user, invoice.id);
  }
}
