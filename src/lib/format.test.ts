import { describe, expect, it } from 'vitest'
import { formatFullDate, formatLocation, formatRelativeDate, formatSalary } from './format'

const NBSP = ' '

describe('formatSalary', () => {
  it('formats a range', () => {
    expect(formatSalary({ from: 25000, to: 35000 })).toBe(`25${NBSP}000 – 35${NBSP}000${NBSP}грн`)
  })

  it('formats only from', () => {
    expect(formatSalary({ from: 28000 })).toBe(`від 28${NBSP}000${NBSP}грн`)
  })

  it('formats only to', () => {
    expect(formatSalary({ to: 30000 })).toBe(`до 30${NBSP}000${NBSP}грн`)
  })

  it('collapses equal bounds', () => {
    expect(formatSalary({ from: 25000, to: 25000 })).toBe(`25${NBSP}000${NBSP}грн`)
  })

  it('keeps zero bounds', () => {
    expect(formatSalary({ from: 0 })).toBe(`від 0${NBSP}грн`)
  })

  it('returns null for missing salary', () => {
    expect(formatSalary(null)).toBeNull()
    expect(formatSalary({})).toBeNull()
  })
})

describe('formatFullDate', () => {
  it('formats without the year suffix', () => {
    expect(formatFullDate(new Date(2026, 10, 28, 12, 0).toISOString())).toBe('28 листопада 2026')
  })

  it('formats a single-digit day', () => {
    expect(formatFullDate(new Date(2026, 2, 5, 12, 0).toISOString())).toBe('5 березня 2026')
  })
})

describe('formatRelativeDate', () => {
  const now = new Date(2026, 10, 28, 15, 30)
  const at = (...args: [number, number, number, number, number]) =>
    new Date(...args).toISOString()

  it('shows just now under a minute', () => {
    expect(formatRelativeDate(at(2026, 10, 28, 15, 30), now)).toBe('щойно')
  })

  it('shows just now for future dates', () => {
    expect(formatRelativeDate(at(2026, 10, 28, 16, 30), now)).toBe('щойно')
  })

  it('shows minutes', () => {
    expect(formatRelativeDate(at(2026, 10, 28, 15, 29), now)).toBe('1 хвилину тому')
    expect(formatRelativeDate(at(2026, 10, 28, 15, 28), now)).toBe('2 хвилини тому')
    expect(formatRelativeDate(at(2026, 10, 28, 15, 5), now)).toBe('25 хвилин тому')
  })

  it('shows hours within the same day', () => {
    expect(formatRelativeDate(at(2026, 10, 28, 14, 0), now)).toBe('1 годину тому')
    expect(formatRelativeDate(at(2026, 10, 28, 13, 0), now)).toBe('2 години тому')
    expect(formatRelativeDate(at(2026, 10, 28, 10, 0), now)).toBe('5 годин тому')
    expect(formatRelativeDate(at(2026, 10, 28, 1, 0), now)).toBe('14 годин тому')
  })

  it('shows yesterday by calendar day', () => {
    expect(formatRelativeDate(at(2026, 10, 27, 23, 50), now)).toBe('вчора')
    expect(formatRelativeDate(at(2026, 10, 27, 0, 5), now)).toBe('вчора')
  })

  it('shows yesterday for a short gap across midnight', () => {
    const early = new Date(2026, 10, 28, 0, 10)
    expect(formatRelativeDate(at(2026, 10, 27, 23, 50), early)).toBe('20 хвилин тому')
    expect(formatRelativeDate(at(2026, 10, 27, 20, 0), early)).toBe('вчора')
  })

  it('shows days with plurals', () => {
    expect(formatRelativeDate(at(2026, 10, 26, 9, 0), now)).toBe('2 дні тому')
    expect(formatRelativeDate(at(2026, 10, 23, 9, 0), now)).toBe('5 днів тому')
    expect(formatRelativeDate(at(2026, 10, 7, 9, 0), now)).toBe('21 день тому')
    expect(formatRelativeDate(at(2026, 9, 29, 9, 0), now)).toBe('30 днів тому')
  })

  it('falls back to the full date after 30 days', () => {
    expect(formatRelativeDate(at(2026, 9, 28, 9, 0), now)).toBe('28 жовтня 2026')
  })
})

describe('formatLocation', () => {
  const kyiv = { id: 1, name: 'Київ' }

  it('joins city and remote', () => {
    expect(formatLocation(kyiv, true)).toBe('Київ · Віддалено')
  })

  it('shows only city', () => {
    expect(formatLocation(kyiv, false)).toBe('Київ')
  })

  it('shows only remote', () => {
    expect(formatLocation(null, true)).toBe('Віддалено')
  })

  it('returns null without city and remote', () => {
    expect(formatLocation(null, false)).toBeNull()
  })
})
