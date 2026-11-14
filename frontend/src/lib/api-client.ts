import type { ApiErrorBody, ApiSuccessBody, ErrorDetails } from "@/types/api"
import { env } from "./env"
import { supabase } from "./supabase"

export class ApiError extends Error {
  readonly code: string
  readonly status: number
  readonly details?: ErrorDetails

  constructor(code: string, message: string, status: number, details?: ErrorDetails) {
    super(message)
    this.name = "ApiError"
    this.code = code
    this.status = status
    this.details = details
  }
}

type Method = "GET" | "POST" | "PUT" | "PATCH" | "DELETE"

async function request<T>(method: Method, path: string, body?: unknown): Promise<T> {
  const { data } = await supabase.auth.getSession()
  const token = data.session?.access_token

  let response: Response
  try {
    response = await fetch(`${env.apiUrl}/api${path}`, {
      method,
      headers: {
        ...(token && { Authorization: `Bearer ${token}` }),
        ...(body !== undefined && { "Content-Type": "application/json" }),
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    })
  } catch {
    throw new ApiError("network_error", "Can't reach the server. Check your connection.", 0)
  }

  const json: unknown = await response.json().catch(() => null)

  if (!response.ok) {
    const error = (json as Partial<ApiErrorBody> | null)?.error
    throw new ApiError(
      error?.code ?? "internal_error",
      error?.message ?? "Something went wrong. Please try again.",
      response.status,
      error?.details,
    )
  }

  return (json as ApiSuccessBody<T>).data
}

export const apiClient = {
  get: <T>(path: string) => request<T>("GET", path),
  post: <T>(path: string, body?: unknown) => request<T>("POST", path, body),
  put: <T>(path: string, body?: unknown) => request<T>("PUT", path, body),
  patch: <T>(path: string, body?: unknown) => request<T>("PATCH", path, body),
  delete: <T>(path: string) => request<T>("DELETE", path),
}
