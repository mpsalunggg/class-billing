import { z } from "zod"

const envSchema = z.object({
  VITE_SUPABASE_URL: z.url(),
  VITE_SUPABASE_PUBLISHABLE_KEY: z.string().min(1),
  VITE_API_URL: z.url(),
})

const parsed = envSchema.safeParse(import.meta.env)

if (!parsed.success) {
  const missing = parsed.error.issues.map((issue) => issue.path.join(".")).join(", ")
  throw new Error(`Invalid frontend env (${missing}). Run \`pnpm setup\` to create frontend/.env.`)
}

export const env = {
  supabaseUrl: parsed.data.VITE_SUPABASE_URL,
  supabaseKey: parsed.data.VITE_SUPABASE_PUBLISHABLE_KEY,
  apiUrl: parsed.data.VITE_API_URL,
}
