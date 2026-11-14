import { execSync } from 'node:child_process';
import { resolve } from 'node:path';

// Every e2e run starts from the seed: migrations + seed.sql on the local Supabase.
export default function setup() {
  execSync('pnpm exec supabase db reset', {
    cwd: resolve(import.meta.dirname, '../..'),
    stdio: 'ignore',
  });
}
