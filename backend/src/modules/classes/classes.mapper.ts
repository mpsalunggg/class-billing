import type { Role } from '../../common/types/auth-user.js';
import { toNumber } from '../../common/utils/numbers.js';

export interface PersonRef {
  id: string;
  fullName: string;
}

export interface ClassDto {
  id: string;
  name: string;
  tutor: PersonRef;
  capacity: number;
  seatsTaken: number;
  packageHours: number;
  tutorRate: number;
  /** Admins only. */
  studentRate?: number;
  /** Admins only. */
  marginPerHour?: number;
}

export interface CatalogueClassDto {
  id: string;
  name: string;
  tutorName: string;
  capacity: number;
  seatsLeft: number;
  packageHours: number;
  packagePrice: number;
}

export interface ClassRow {
  id: string;
  name: string;
  capacity: number;
  package_hours: number | string;
  tutor_rate: number | string;
  tutor: { id: string; full_name: string } | null;
  pricing: { student_rate: number | string } | null;
  enrollments: { status: string }[];
}

export interface CatalogueRow {
  class_id: string | null;
  name: string | null;
  tutor_name: string | null;
  capacity: number | null;
  seats_left: number | null;
  package_hours: number | string | null;
  package_price: number | string | null;
}

export function toClassDto(row: ClassRow, role: Role): ClassDto {
  const tutorRate = toNumber(row.tutor_rate);
  const dto: ClassDto = {
    id: row.id,
    name: row.name,
    tutor: { id: row.tutor?.id ?? '', fullName: row.tutor?.full_name ?? '' },
    capacity: row.capacity,
    seatsTaken: row.enrollments.filter((e) => e.status === 'pending' || e.status === 'active').length,
    packageHours: toNumber(row.package_hours),
    tutorRate,
  };

  if (role === 'admin' && row.pricing) {
    dto.studentRate = toNumber(row.pricing.student_rate);
    dto.marginPerHour = dto.studentRate - tutorRate;
  }
  return dto;
}

export function toCatalogueDto(row: CatalogueRow): CatalogueClassDto {
  return {
    id: row.class_id ?? '',
    name: row.name ?? '',
    tutorName: row.tutor_name ?? '',
    capacity: row.capacity ?? 0,
    seatsLeft: row.seats_left ?? 0,
    packageHours: toNumber(row.package_hours),
    packagePrice: toNumber(row.package_price),
  };
}
