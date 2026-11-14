import type { Database } from "./database"

export type Role = Database["public"]["Enums"]["app_role"]

export type ErrorDetails = Record<string, string>

export interface ApiErrorBody {
  error: { code: string; message: string; details?: ErrorDetails }
}

export interface ApiSuccessBody<T> {
  data: T
  meta?: PageMeta
}

export interface PageMeta {
  page: number
  pageSize: number
  total: number
  totalPages: number
}

/** One page of a paginated list (see "Pagination" in docs/API.md). */
export interface Page<T> {
  items: T[]
  meta: PageMeta
}

export interface Me {
  id: string
  email: string
  fullName: string
  role: Role
}
