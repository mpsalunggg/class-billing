import { apiClient } from "@/lib/api-client"
import { supabase } from "@/lib/supabase"
import type { Me } from "@/types/api"

export const authApi = {
  getMe: () => apiClient.get<Me>("/me"),

  signIn: async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) throw error
  },

  signOut: () => supabase.auth.signOut(),
}
