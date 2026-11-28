import { useMutation } from "@tanstack/react-query"
import { authApi } from "../api/auth.api"
import type { RegisterValues } from "../schemas/register.schema"

// Sign-ups need no email confirmation, so a session comes back and the guest
// guard sends the new student home, same as after signing in.
export function useSignUp() {
  return useMutation({
    mutationFn: ({ email, password, fullName }: RegisterValues) => authApi.signUp(email, password, fullName),
  })
}
