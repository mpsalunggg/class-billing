import { execSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const BACKEND_ROOT = resolve(import.meta.dirname, '../..');
// The Supabase CLI works from the repository root, where supabase/config.toml lives.
const REPO_ROOT = resolve(BACKEND_ROOT, '..');

function envValue(name: string, fallback: string): string {
  const fromProcess = process.env[name];
  if (fromProcess) return fromProcess;

  // The global setup runs before the app loads backend/.env.
  const env = readFileSync(resolve(BACKEND_ROOT, '.env'), 'utf8');
  const match = env.split('\n').find((line) => line.startsWith(`${name}=`));
  return match ? match.slice(name.length + 1).trim() : fallback;
}

/**
 * Resets the local database and waits until it answers again.
 *
 * `supabase db reset` restarts the database and auth containers, so a query
 * or sign-in that follows it too early is cut off mid-flight.
 */
export async function resetDatabase(): Promise<void> {
  execSync('pnpm exec supabase db reset', { cwd: REPO_ROOT, stdio: 'ignore' });
  await waitForDatabase();
}

/** Waits until the API can serve a query and a sign-in again. */
export async function waitForDatabase(): Promise<void> {
  const url = envValue('SUPABASE_URL', 'http://127.0.0.1:54321');
  const deadline = Date.now() + 60_000;

  while (Date.now() < deadline) {
    try {
      const [rest, auth] = await Promise.all([fetch(`${url}/rest/v1/`), fetch(`${url}/auth/v1/health`)]);
      if (rest.ok && auth.ok) return;
    } catch {
      // The server is still coming up.
    }
    await new Promise((done) => setTimeout(done, 500));
  }

  throw new Error('The local database did not come back after the reset.');
}
