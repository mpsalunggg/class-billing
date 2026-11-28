import { apiClient } from "@/lib/api-client"
import { supabase } from "@/lib/supabase"
import type { Me } from "@/types/api"

export const authApi = {
  getMe: () => apiClient.get<Me>("/me"),

  signIn: async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) throw error
  },

  // No role is sent: the database makes every self-registered user a student.
  // Returns whether a session came back (false if email confirmation is on).
  signUp: async (email: string, password: string, fullName: string) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: fullName } },
    })
    if (error) throw error
    return Boolean(data.session)
  },

  signOut: () =>supabase.auth.signOut(),
}
