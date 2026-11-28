import { z } from "zod"

export const registerSchema = z
  .object({
    fullName: z.string().trim().min(1, "Enter your full name."),
    email: z.email("Enter a valid email address."),
    password: z.string().min(8, "Use at least 8 characters."),
    confirmPassword: z.string(),
  })
  .refine((values) => values.password === values.confirmPassword, {
    message: "The passwords don't match.",
    path: ["confirmPassword"],
  })

export type RegisterValues = z.infer<typeof registerSchema>
