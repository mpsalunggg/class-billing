import type { Session } from "@supabase/supabase-js"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react"
import { supabase } from "@/lib/supabase"
import { authApi } from "../api/auth.api"
import { AuthContext, type AuthState } from "./auth-context"

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient()
  // undefined = session not read from storage yet
  const [session, setSession] = useState<Session | null | undefined>(undefined)

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session))
    const { data } = supabase.auth.onAuthStateChange((_event, next) => setSession(next))
    return () => data.subscription.unsubscribe()
  }, [])

  const me = useQuery({
    queryKey: ["auth", "me", session?.user.id],
    queryFn: authApi.getMe,
    enabled: Boolean(session),
    staleTime: Infinity,
  })

  const signOut = useCallback(async () => {
    await authApi.signOut()
    queryClient.clear()
  }, [queryClient])

  const value = useMemo<AuthState>(() => {
    const loading = session === undefined || (session !== null && me.isPending)
    return {
      status: loading ? "loading" : session && me.data ? "signed-in" : "signed-out",
      me: me.data ?? null,
      signOut,
    }
  }, [session, me.isPending, me.data, signOut])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
