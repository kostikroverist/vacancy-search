import { describe, expect, it } from 'vitest'
import { toQueryString } from '../../api/vacancies'
import { fromDraft, parseFilters, toDraft } from './search-params'

const parse = (query: string) => parseFilters(new URLSearchParams(query))

describe('parseFilters', () => {
  it('returns empty filters for empty params', () => {
    expect(parse('')).toEqual({})
  })

  it('parses all valid params', () => {
    expect(parse('q=react&city=2&salaryFrom=30000&remote=1&page=3')).toEqual({
      q: 'react',
      city: 2,
      salaryFrom: 30000,
      remote: true,
      page: 3,
    })
  })

  it('trims q and omits blank q', () => {
    expect(parse('q=%20react%20')).toEqual({ q: 'react' })
    expect(parse('q=%20%20')).toEqual({})
  })

  it('ignores invalid city', () => {
    for (const v of ['abc', '-5', '1.5', '', '0']) {
      expect(parse(`city=${v}`)).toEqual({})
    }
  })

  it('ignores invalid salaryFrom and keeps zero', () => {
    for (const v of ['abc', '-5', '1.5', '']) {
      expect(parse(`salaryFrom=${v}`)).toEqual({})
    }
    expect(parse('salaryFrom=0')).toEqual({ salaryFrom: 0 })
  })

  it('accepts remote only as 1', () => {
    expect(parse('remote=1')).toEqual({ remote: true })
    for (const v of ['0', 'true', '']) {
      expect(parse(`remote=${v}`)).toEqual({})
    }
  })

  it('omits page 1 and invalid pages', () => {
    for (const v of ['1', '0', '-2', '2.5', 'abc', '']) {
      expect(parse(`page=${v}`)).toEqual({})
    }
    expect(parse('page=2')).toEqual({ page: 2 })
  })

  it('ignores numbers beyond the safe integer range', () => {
    const huge = '99999999999999999999'
    expect(parse(`page=${huge}&salaryFrom=${huge}&city=${huge}`)).toEqual({})
  })
})

describe('toDraft', () => {
  it('converts empty filters', () => {
    expect(toDraft({})).toEqual({ q: '', city: '', salaryFrom: '', remote: false })
  })

  it('converts filled filters and drops page', () => {
    expect(toDraft({ q: 'react', city: 2, salaryFrom: 0, remote: true, page: 4 })).toEqual({
      q: 'react',
      city: '2',
      salaryFrom: '0',
      remote: true,
    })
  })
})

describe('fromDraft', () => {
  it('returns empty filters for an empty draft', () => {
    expect(fromDraft({ q: '', city: '', salaryFrom: '', remote: false })).toEqual({})
  })

  it('converts a filled draft without page', () => {
    expect(fromDraft({ q: ' react ', city: '2', salaryFrom: '30 000', remote: true })).toEqual({
      q: 'react',
      city: 2,
      salaryFrom: 30000,
      remote: true,
    })
  })

  it('omits invalid numeric values', () => {
    expect(fromDraft({ q: '', city: 'x', salaryFrom: '30k', remote: false })).toEqual({})
    expect(fromDraft({ q: '', city: '', salaryFrom: '-5', remote: false })).toEqual({})
    expect(fromDraft({ q: '', city: '', salaryFrom: '1.5', remote: false })).toEqual({})
  })
})

describe('round-trip', () => {
  it('parse then toQueryString keeps valid params', () => {
    const query = '?q=react&city=2&salaryFrom=30000&remote=1&page=3'
    expect(toQueryString(parse(query))).toBe(query)
  })

  it('drops invalid params and page 1', () => {
    expect(toQueryString(parse('q=%20&city=abc&salaryFrom=-1&remote=0&page=1'))).toBe('')
  })

  it('draft round-trip resets page', () => {
    const filters = parse('q=react&salaryFrom=100&page=5')
    expect(toQueryString(fromDraft(toDraft(filters)))).toBe('?q=react&salaryFrom=100')
  })
})
