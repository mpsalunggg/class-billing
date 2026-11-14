import type { Database } from "./database"

export type Role = Database["public"]["Enums"]["app_role"]

export type ErrorDetails = Record<string, string>

export interface ApiErrorBody {
  error: { code: string; message: string; details?: ErrorDetails }
}

export interface ApiSuccessBody<T> {
  data: T
}

export interface Me {
  id: string
  email: string
  fullName: string
  role: Role
}
