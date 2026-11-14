import { createClient } from "@supabase/supabase-js"
import { env } from "./env"

// Used for sign-in only. All data goes through the API.
export const supabase = createClient(env.supabaseUrl, env.supabaseKey)
