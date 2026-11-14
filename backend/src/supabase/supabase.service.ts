import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { Env } from '../config/env.schema.js';
import type { Database } from '../database/database.types.js';

export type Db = SupabaseClient<Database>;

// Clients act as the signed-in user, so RLS always applies. No service-role key.
@Injectable()
export class SupabaseService {
  private readonly url: string;
  private readonly key: string;

  constructor(config: ConfigService<Env, true>) {
    this.url = config.get('SUPABASE_URL', { infer: true });
    this.key = config.get('SUPABASE_PUBLISHABLE_KEY', { infer: true });
  }

  forUser(accessToken: string): Db {
    return createClient<Database>(this.url, this.key, {
      global: { headers: { Authorization: `Bearer ${accessToken}` } },
      auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    });
  }
}
