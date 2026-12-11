import type { City, Salary } from '../types/vacancy'

const numberFormat = new Intl.NumberFormat('uk-UA')
const relativeFormat = new Intl.RelativeTimeFormat('uk', { numeric: 'always' })
const dateFormat = new Intl.DateTimeFormat('uk', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
})

const MINUTE = 60_000
const HOUR = 60 * MINUTE
const MAX_RELATIVE_DAYS = 30

function formatMoney(value: number): string {
  return `${numberFormat.format(value)}\u00a0грн`
}

function dayIndex(date: Date): number {
  return Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86_400_000
}

export function formatSalary(salary: Salary | null): string | null {
  if (!salary) return null
  const { from, to } = salary
  const hasFrom = typeof from === 'number'
  const hasTo = typeof to === 'number'

  if (hasFrom && hasTo) {
    if (from === to) return formatMoney(from)
    return `${numberFormat.format(from)} – ${formatMoney(to)}`
  }
  if (hasFrom) return `від ${formatMoney(from)}`
  if (hasTo) return `до ${formatMoney(to)}`
  return null
}

export function formatFullDate(iso: string): string {
  const parts = dateFormat.formatToParts(new Date(iso))
  const pick = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((part) => part.type === type)?.value ?? ''
  return `${pick('day')} ${pick('month')} ${pick('year')}`
}

export function formatRelativeDate(iso: string, now: Date = new Date()): string {
  const date = new Date(iso)
  const diff = now.getTime() - date.getTime()

  if (diff < MINUTE) return 'щойно'
  if (diff < HOUR) return relativeFormat.format(-Math.floor(diff / MINUTE), 'minute')

  const days = dayIndex(now) - dayIndex(date)
  if (days === 0) return relativeFormat.format(-Math.floor(diff / HOUR), 'hour')
  if (days === 1) return 'вчора'
  if (days <= MAX_RELATIVE_DAYS) return relativeFormat.format(-days, 'day')
  return formatFullDate(iso)
}

export function formatLocation(city: City | null, remote: boolean): string | null {
  const parts = [city?.name, remote ? 'Віддалено' : null].filter(
    (part): part is string => Boolean(part),
  )
  return parts.length > 0 ? parts.join(' · ') : null
}
