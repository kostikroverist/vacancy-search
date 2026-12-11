import { describe, expect, it } from 'vitest'
import { toQueryString } from './vacancies'

describe('toQueryString', () => {
  it('returns empty string without filters', () => {
    expect(toQueryString({})).toBe('')
  })

  it('serializes all filters', () => {
    expect(
      toQueryString({ q: 'react dev', city: 2, salaryFrom: 30000, remote: true, page: 3 }),
    ).toBe('?q=react+dev&city=2&salaryFrom=30000&remote=1&page=3')
  })

  it('omits empty search, disabled remote and first page', () => {
    expect(toQueryString({ q: '', remote: false, page: 1 })).toBe('')
  })

  it('keeps zero salary', () => {
    expect(toQueryString({ salaryFrom: 0 })).toBe('?salaryFrom=0')
  })
})
