import { Injectable } from '@nestjs/common';
import { ApiError } from '../../common/errors/api-error.js';
import type { AuthUser } from '../../common/types/auth-user.js';
import { SupabaseService } from '../../supabase/supabase.service.js';
import {
  type CatalogueClassDto,
  type ClassDto,
  type ClassRow,
  type PersonRef,
  toCatalogueDto,
  toClassDto,
} from './classes.mapper.js';
import type { CreateClassInput, UpdateClassInput } from './schemas/class.schema.js';

// `pricing` is admin-only through RLS, so for tutors it simply comes back null.
const CLASS_COLUMNS = `
  id, name, capacity, package_hours, tutor_rate,
  tutor:profiles!classes_tutor_id_fkey(id, full_name),
  pricing:class_pricing(student_rate),
  enrollments(status)
`;

const CATALOGUE_COLUMNS = 'class_id, name, tutor_name, capacity, seats_left, package_hours, package_price';

@Injectable()
export class ClassesService {
  constructor(private readonly supabase: SupabaseService) {}

  async catalogue(user: AuthUser): Promise<CatalogueClassDto[]> {
    const { data, error } = await this.supabase
      .forUser(user.accessToken)
      .from('class_catalogue')
      .select(CATALOGUE_COLUMNS)
      .order('name');
    if (error) throw error;
    return data.map(toCatalogueDto);
  }

  async list(user: AuthUser): Promise<ClassDto[]> {
    const { data, error } = await this.supabase
      .forUser(user.accessToken)
      .from('classes')
      .select(CLASS_COLUMNS)
      .order('name')
      .overrideTypes<ClassRow[], { merge: false }>();
    if (error) throw error;
    return data.map((row) => toClassDto(row, user.role));
  }

  async get(user: AuthUser, id: string): Promise<ClassDto | CatalogueClassDto> {
    const db = this.supabase.forUser(user.accessToken);

    if (user.role === 'student') {
      // Students only see classes they're enrolled in (RLS), in catalogue shape.
      const { data: visible, error } = await db.from('classes').select('id').eq('id', id).maybeSingle();
      if (error) throw error;
      if (!visible) throw new ApiError('class_not_found');

      const { data, error: catalogueError } = await db
        .from('class_catalogue')
        .select(CATALOGUE_COLUMNS)
        .eq('class_id', id)
        .single();
      if (catalogueError) throw catalogueError;
      return toCatalogueDto(data);
    }

    const { data, error } = await db
      .from('classes')
      .select(CLASS_COLUMNS)
      .eq('id', id)
      .maybeSingle()
      .overrideTypes<ClassRow, { merge: false }>();
    if (error) throw error;
    if (!data) throw new ApiError('class_not_found');
    return toClassDto(data, user.role);
  }

  async create(user: AuthUser, input: CreateClassInput): Promise<ClassDto> {
    const { data: id, error } = await this.supabase.forUser(user.accessToken).rpc('create_class', {
      p_name: input.name,
      p_tutor_id: input.tutorId,
      p_capacity: input.capacity,
      p_package_hours: input.packageHours,
      p_student_rate: input.studentRate,
      p_tutor_rate: input.tutorRate,
    });
    if (error) throw error;
    return this.get(user, id) as Promise<ClassDto>;
  }

  async update(user: AuthUser, id: string, input: UpdateClassInput): Promise<ClassDto> {
    const { error } = await this.supabase.forUser(user.accessToken).rpc('update_class', {
      p_class_id: id,
      p_name: input.name,
      p_tutor_id: input.tutorId,
      p_capacity: input.capacity,
      p_package_hours: input.packageHours,
      p_student_rate: input.studentRate,
      p_tutor_rate: input.tutorRate,
    });
    if (error) throw error;
    return this.get(user, id) as Promise<ClassDto>;
  }

  async tutors(user: AuthUser): Promise<PersonRef[]> {
    const { data, error } = await this.supabase
      .forUser(user.accessToken)
      .from('profiles')
      .select('id, full_name')
      .eq('role', 'tutor')
      .order('full_name');
    if (error) throw error;
    return data.map((row) => ({ id: row.id, fullName: row.full_name }));
  }
}
