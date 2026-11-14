// Signs in a seeded account against the local Supabase (`pnpm db:start`).
// All seeded accounts use the password `password123` (see supabase/seed.sql).

export type SeedAccount = 'admin' | 'tutor1' | 'tutor2' | 'student1' | 'student2' | 'student3';

const tokens = new Map<SeedAccount, string>();

export async function signIn(account: SeedAccount): Promise<string> {
  const cached = tokens.get(account);
  if (cached) return cached;

  const response = await fetch(`${process.env.SUPABASE_URL}/auth/v1/token?grant_type=password`, {
    method: 'POST',
    headers: {
      apikey: process.env.SUPABASE_PUBLISHABLE_KEY ?? '',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ email: `${account}@stargeneration.test`, password: 'password123' }),
  });
  if (!response.ok) {
    throw new Error(`Sign-in failed for ${account} (${response.status}). Is Supabase running and seeded?`);
  }

  const { access_token: token } = (await response.json()) as { access_token: string };
  tokens.set(account, token);
  return token;
}
