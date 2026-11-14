import type { RunOut } from '../../common/utils/run-out.js';
import { toNumber } from '../../common/utils/numbers.js';
import type { Database } from '../../database/database.types.js';
import type { MyInvoiceDto } from '../invoices/invoices.mapper.js';

type EnrollmentStatus = Database['public']['Enums']['enrollment_status'];

export interface HoursDto {
  bought: number;
  used: number;
  left: number;
}

export interface StudentEnrollmentDto {
  enrollmentId: string;
  classId: string;
  className: string;
  status: EnrollmentStatus;
  hours: HoursDto;
}

export interface StudentDto {
  id: string;
  fullName: string;
  email: string;
  enrollments: StudentEnrollmentDto[];
}

export interface StudentRow {
  id: string;
  full_name: string;
  email: string;
  enrollments: {
    id: string;
    class_id: string;
    status: EnrollmentStatus;
    class: { name: string } | null;
  }[];
}

export interface BalanceRow {
  enrollment_id: string | null;
  hours_bought: number | string | null;
  hours_used: number | string | null;
  hours_left: number | string | null;
}

const NO_HOURS: HoursDto = { bought: 0, used: 0, left: 0 };

export function toHoursDto(balance: BalanceRow | undefined): HoursDto {
  if (!balance) return NO_HOURS;
  return {
    bought: toNumber(balance.hours_bought),
    used: toNumber(balance.hours_used),
    left: toNumber(balance.hours_left),
  };
}

export function toStudentDto(row: StudentRow, balances: Map<string, BalanceRow>): StudentDto {
  return {
    id: row.id,
    fullName: row.full_name,
    email: row.email,
    enrollments: row.enrollments.map((e) => ({
      enrollmentId: e.id,
      classId: e.class_id,
      className: e.class?.name ?? '',
      status: e.status,
      hours: toHoursDto(balances.get(e.id)),
    })),
  };
}

export interface MyEnrollmentDto {
  enrollmentId: string;
  status: EnrollmentStatus;
  class: { id: string; name: string; tutorName: string };
  hours: HoursDto;
  /** Any unpaid invoice: the first package (seat held) or a renewal. */
  openInvoice: MyInvoiceDto | null;
  /** Set when the scheduled lessons ahead use up the hours left. */
  estimate: { lessonsLeft: number; runsOutOn: string | null } | null;
}

export interface MyEnrollmentRow {
  id: string;
  status: EnrollmentStatus;
  class: { id: string; name: string; tutor: { full_name: string } | null } | null;
}

export function toMyEnrollmentDto(
  row: MyEnrollmentRow,
  balance: BalanceRow | undefined,
  openInvoice: MyInvoiceDto | null,
  runOut: RunOut | null,
): MyEnrollmentDto {
  return {
    enrollmentId: row.id,
    status: row.status,
    class: { id: row.class?.id ?? '', name: row.class?.name ?? '', tutorName: row.class?.tutor?.full_name ?? '' },
    hours: toHoursDto(balance),
    openInvoice,
    estimate: runOut?.low ? { lessonsLeft: runOut.lessonsCovered, runsOutOn: runOut.runsOutOn } : null,
  };
}
