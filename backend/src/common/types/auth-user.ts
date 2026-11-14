import type { Request } from 'express';
import type { Database } from '../../database/database.types.js';

export type Role = Database['public']['Enums']['app_role'];

export interface AuthUser {
  id: string;
  email: string;
  fullName: string;
  role: Role;
  accessToken: string;
}

export interface AuthenticatedRequest extends Request {
  user: AuthUser;
}
