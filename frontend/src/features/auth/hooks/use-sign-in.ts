import { useMutation } from "@tanstack/react-query"
import { authApi } from "../api/auth.api"
import type { LoginValues } from "../schemas/login.schema"

// On success the session changes, AuthProvider loads /me, and the guest guard
// sends the user to their role's home.
export function useSignIn() {
  return useMutation({
    mutationFn: ({ email, password }: LoginValues) => authApi.signIn(email, password),
  })
}
