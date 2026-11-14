import { type CanActivate, type ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { IS_PUBLIC } from '../../common/decorators/public.decorator.js';
import { ApiError } from '../../common/errors/api-error.js';
import type { AuthenticatedRequest } from '../../common/types/auth-user.js';
import { SupabaseService } from '../../supabase/supabase.service.js';

@Injectable()
export class SupabaseAuthGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly supabase: SupabaseService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isPublic) return true;

    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const token = this.bearerToken(request.headers.authorization);
    if (!token) throw new ApiError('unauthorized');

    const db = this.supabase.forUser(token);

    const { data: auth, error: authError } = await db.auth.getUser(token);
    if (authError || !auth.user) throw new ApiError('unauthorized');

    // Role comes from profiles, not user metadata (users can edit their own metadata).
    const { data: profile } = await db
      .from('profiles')
      .select('full_name, role')
      .eq('id', auth.user.id)
      .maybeSingle();
    if (!profile) throw new ApiError('unauthorized');

    request.user = {
      id: auth.user.id,
      email: auth.user.email ?? '',
      fullName: profile.full_name,
      role: profile.role,
      accessToken: token,
    };
    return true;
  }

  private bearerToken(header: string | undefined): string | null {
    const [scheme, token] = header?.split(' ') ?? [];
    return scheme?.toLowerCase() === 'bearer' && token ? token : null;
  }
}
