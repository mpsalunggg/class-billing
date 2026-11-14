import { resetDatabase } from './helpers/reset.js';

// Every e2e run starts from the seed: migrations + seed.sql on the local Supabase.
export default async function setup() {
  await resetDatabase();
}
