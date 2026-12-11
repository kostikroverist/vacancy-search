import { describe, expect, it } from 'vitest'
import { formatResultsTitle } from './results-title'

describe('formatResultsTitle', () => {
  it.each([
    [0, 'Знайдено 0 вакансій'],
    [1, 'Знайдено 1 вакансію'],
    [2, 'Знайдено 2 вакансії'],
    [4, 'Знайдено 4 вакансії'],
    [5, 'Знайдено 5 вакансій'],
    [11, 'Знайдено 11 вакансій'],
    [14, 'Знайдено 14 вакансій'],
    [21, 'Знайдено 21 вакансію'],
    [22, 'Знайдено 22 вакансії'],
    [40, 'Знайдено 40 вакансій'],
    [111, 'Знайдено 111 вакансій'],
  ])('%i', (total, expected) => {
    expect(formatResultsTitle(total)).toBe(expected)
  })
})
