import { createContext } from "react"
import type { Me } from "@/types/api"

export type AuthStatus = "loading" | "signed-out" | "signed-in"

export interface AuthState {
  status: AuthStatus
  me: Me | null
  signOut: () => Promise<void>
}

export const AuthContext = createContext<AuthState | null>(null)
