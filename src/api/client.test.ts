import { afterEach, describe, expect, it, vi } from 'vitest'
import { ApiError, getErrorMessage, isRetryable, request } from './client'

function respond(body: string | null, init: ResponseInit) {
  vi.stubGlobal('fetch', vi.fn(async () => new Response(body, init)))
}

afterEach(() => {
  vi.unstubAllGlobals()
  vi.unstubAllEnvs()
})

describe('request', () => {
  it('fails fast when VITE_API_URL is missing', async () => {
    vi.stubEnv('VITE_API_URL', '')
    respond('{}', { status: 200, headers: { 'content-type': 'application/json' } })
    await expect(request('/vacancies')).rejects.toThrow('VITE_API_URL is not set')
    expect(fetch).not.toHaveBeenCalled()
  })

  it('rejects an HTML page answered with 200', async () => {
    vi.stubEnv('VITE_API_URL', 'https://api.test')
    respond('<!doctype html>', { status: 200, headers: { 'content-type': 'text/html' } })
    await expect(request('/vacancies')).rejects.toThrow('Expected JSON')
  })

  it('turns an error body into ApiError with the server message', async () => {
    vi.stubEnv('VITE_API_URL', 'https://api.test')
    respond('{"errors":{"city":"Невідоме місто"}}', {
      status: 422,
      headers: { 'content-type': 'application/json' },
    })
    await expect(request('/vacancies?city=999')).rejects.toEqual(
      new ApiError(422, 'Невідоме місто'),
    )
  })

  it('returns undefined for 204', async () => {
    vi.stubEnv('VITE_API_URL', 'https://api.test')
    respond(null, { status: 204 })
    await expect(request('/favorites/1')).resolves.toBeUndefined()
  })
})

describe('isRetryable', () => {
  it('retries only network errors and 5xx', () => {
    expect(isRetryable(new TypeError('Failed to fetch'))).toBe(true)
    expect(isRetryable(new ApiError(503, 'Unavailable'))).toBe(true)
    expect(isRetryable(new ApiError(404, 'Not Found'))).toBe(false)
    expect(isRetryable(new ApiError(422, 'Невідоме місто'))).toBe(false)
    expect(isRetryable(new SyntaxError('Unexpected token <'))).toBe(false)
  })
})

describe('getErrorMessage', () => {
  it('matches the message to the cause', () => {
    expect(getErrorMessage(new ApiError(422, 'Невідоме місто'))).toBe('Невідоме місто')
    expect(getErrorMessage(new TypeError('Failed to fetch'))).toMatch("з'єднання")
    expect(getErrorMessage(new Error('VITE_API_URL is not set'))).toMatch('тимчасово недоступний')
  })
})
