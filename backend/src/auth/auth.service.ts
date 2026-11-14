import { Injectable } from '@nestjs/common';
import type { AuthUser, Role } from '../common/types/auth-user.js';

export interface Profile {
  id: string;
  email: string;
  fullName: string;
  role: Role;
}

@Injectable()
export class AuthService {
  // The guard already loaded the profile for this request; no second query.
  getProfile(user: AuthUser): Profile {
    return { id: user.id, email: user.email, fullName: user.fullName, role: user.role };
  }
}
