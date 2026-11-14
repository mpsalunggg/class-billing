import { SetMetadata } from '@nestjs/common';
import type { Role } from '../types/auth-user.js';

export const ROLES = 'roles';

/** Only these roles may call the route. Without it, any signed-in user may. */
export const Roles = (...roles: Role[]) => SetMetadata(ROLES, roles);
