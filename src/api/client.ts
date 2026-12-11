export class ApiError extends Error {
  readonly status: number

  constructor(status: number, message: string) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

export function isNotFound(error: unknown) {
  return error instanceof ApiError && error.status === 404
}

export function isClientError(error: unknown): error is ApiError {
  return error instanceof ApiError && error.status >= 400 && error.status < 500
}

export function isRetryable(error: unknown) {
  if (error instanceof ApiError) return error.status >= 500
  return error instanceof TypeError
}

export function getErrorMessage(error: unknown) {
  if (isClientError(error)) return error.message
  if (error instanceof TypeError) return "Перевірте з'єднання з інтернетом і спробуйте ще раз."
  return 'Сервіс тимчасово недоступний. Спробуйте ще раз пізніше.'
}

async function readErrorMessage(response: Response) {
  try {
    const body: unknown = await response.json()
    if (typeof body === 'object' && body !== null) {
      if ('message' in body && typeof body.message === 'string') return body.message
      if ('errors' in body && typeof body.errors === 'object' && body.errors !== null) {
        const first = Object.values(body.errors).find((value) => typeof value === 'string')
        if (first) return first
      }
    }
  } catch {
    return response.statusText
  }
  return response.statusText
}

export async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const baseUrl = import.meta.env.VITE_API_URL
  if (!baseUrl) throw new Error('VITE_API_URL is not set')

  const response = await fetch(`${baseUrl}${path}`, init)

  if (!response.ok) {
    throw new ApiError(response.status, await readErrorMessage(response))
  }

  if (response.status === 204) return undefined as T

  if (!response.headers.get('content-type')?.includes('application/json')) {
    throw new Error(`Expected JSON from ${path}, got ${response.headers.get('content-type')}`)
  }

  return response.json() as Promise<T>
}
