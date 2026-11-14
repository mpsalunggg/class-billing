import type { ApiErrorBody, ApiSuccessBody, ErrorDetails, Page } from "@/types/api"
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

async function request<T>(method: Method, path: string, body?: unknown): Promise<ApiSuccessBody<T>> {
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

  return json as ApiSuccessBody<T>
}

async function requestPage<T>(path: string): Promise<Page<T>> {
  const { data, meta } = await request<T[]>("GET", path)
  if (!meta) throw new ApiError("internal_error", "Expected a paginated list.", 500)
  return { items: data, meta }
}

type QueryValue = string | number | undefined

/** Appends the defined params as a query string: withQuery("/invoices", { status: undefined, page: 2 }) → "/invoices?page=2". */
export function withQuery(path: string, params: Record<string, QueryValue>): string {
  const query = new URLSearchParams()
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined) query.set(key, String(value))
  }
  const text = query.toString()
  return text ? `${path}?${text}` : path
}

export const apiClient = {
  get: <T>(path: string) => request<T>("GET", path).then(({ data }) => data),
  getPage: <T>(path: string) => requestPage<T>(path),
  post: <T>(path: string, body?: unknown) => request<T>("POST", path, body).then(({ data }) => data),
  put: <T>(path: string, body?: unknown) => request<T>("PUT", path, body).then(({ data }) => data),
  patch: <T>(path: string, body?: unknown) => request<T>("PATCH", path, body).then(({ data }) => data),
  delete: <T>(path: string) => request<T>("DELETE", path).then(({ data }) => data),
}
