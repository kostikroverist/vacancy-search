import type { Page } from '@playwright/test'
import { expect, test } from './mock-api.ts'
import type { MockApi } from './mock-api.ts'

const heading = (page: Page) => page.getByRole('heading', { level: 1 })
const cards = (page: Page) => page.getByRole('article')
const heart = (page: Page, title: string) =>
  page.getByRole('button', { name: `Зберегти вакансію «${title}»` })
const searchParams = (page: Page) => Object.fromEntries(new URL(page.url()).searchParams)
const favoriteRequests = (api: MockApi) => api.requests.filter((entry) => entry.includes('/favorites/'))

function lastListParams(api: MockApi) {
  const last = api.requests.findLast((entry) => entry.startsWith('GET /vacancies') && !/\/vacancies\/\w/.test(entry))
  return Object.fromEntries(new URLSearchParams(last?.split('?')[1] ?? ''))
}

test('фільтри потрапляють в URL і запит та переживають перезавантаження', async ({ page, api }) => {
  await page.goto('/')
  await expect(heading(page)).toHaveText('Знайдено 12 вакансій')

  await page.getByLabel('Посада або компанія').fill('розробник')
  await page.getByLabel('Місто').selectOption('Львів')
  await page.getByLabel('Зарплата від, грн').fill('65000')
  await page.getByLabel('Віддалено').check()
  await page.getByRole('button', { name: 'Знайти' }).click()

  const applied = { q: 'розробник', city: '2', salaryFrom: '65000', remote: '1' }
  await expect(heading(page)).toHaveText('Знайдено 2 вакансії')
  await expect(cards(page)).toHaveCount(2)
  expect(searchParams(page)).toEqual(applied)
  expect(lastListParams(api)).toEqual(applied)

  await page.reload()
  await expect(heading(page)).toHaveText('Знайдено 2 вакансії')
  await expect(page.getByLabel('Посада або компанія')).toHaveValue('розробник')
  await expect(page.getByLabel('Місто')).toHaveValue('2')
  await expect(page.getByLabel('Зарплата від, грн')).toHaveValue('65000')
  await expect(page.getByLabel('Віддалено')).toBeChecked()
})

test('пагінація змінює сторінку, а новий пошук скидає її', async ({ page, api }) => {
  await page.goto('/')
  await expect(cards(page)).toHaveCount(10)

  await page.getByRole('button', { name: 'Сторінка 2' }).click()
  await expect(cards(page)).toHaveCount(2)
  await expect(page.getByRole('button', { name: 'Сторінка 2' })).toHaveAttribute('aria-current', 'page')
  expect(searchParams(page)).toEqual({ page: '2' })
  expect(lastListParams(api)).toEqual({ page: '2' })

  await page.getByLabel('Посада або компанія').fill('інженер')
  await page.getByRole('button', { name: 'Знайти' }).click()
  await expect(heading(page)).toHaveText('Знайдено 4 вакансії')
  expect(searchParams(page)).toEqual({ q: 'інженер' })
})

test('сторінка за межами результатів пропонує повернутись на першу', async ({ page }) => {
  await page.goto('/?page=5')
  await expect(page.getByRole('heading', { name: 'Такої сторінки немає' })).toBeVisible()

  await page.getByRole('button', { name: 'На першу сторінку' }).click()
  await expect(cards(page)).toHaveCount(10)
  expect(searchParams(page)).toEqual({})
})

test('порожній результат пропонує скинути фільтри', async ({ page }) => {
  await page.goto('/?q=кондитер')
  await expect(page.getByRole('heading', { name: 'Нічого не знайдено' })).toBeVisible()

  await page.getByRole('button', { name: 'Скинути фільтри' }).click()
  await expect(heading(page)).toHaveText('Знайдено 12 вакансій')
  expect(searchParams(page)).toEqual({})
})

test('з деталей «До списку вакансій» повертає до тих самих фільтрів', async ({ page }) => {
  await page.goto('/?city=2')
  await expect(heading(page)).toHaveText('Знайдено 6 вакансій')

  await page.getByRole('link', { name: 'Backend-розробник 2', exact: true }).click()
  await expect(page).toHaveURL('/vacancies/2')
  await expect(heading(page)).toHaveText('Backend-розробник 2')

  await page.getByRole('link', { name: 'До списку вакансій' }).click()
  await expect(heading(page)).toHaveText('Знайдено 6 вакансій')
  expect(searchParams(page)).toEqual({ city: '2' })
  await expect(page.getByLabel('Місто')).toHaveValue('2')
})

test('пряме посилання на вакансію відкривається, а «назад» веде на список', async ({ page }) => {
  await page.goto('/vacancies/3')
  await expect(heading(page)).toHaveText('QA-інженер 3')
  await expect(page.getByRole('link', { name: 'До списку вакансій' })).toHaveAttribute('href', '/')
})

test('збереження синхронне між списком і деталями', async ({ page, api }) => {
  await page.goto('/')
  const button = heart(page, 'Frontend-розробник 1')
  await expect(button).toHaveAttribute('aria-pressed', 'false')

  await button.click()
  await expect(button).toHaveAttribute('aria-pressed', 'true')
  await expect(page.getByText('Вакансію збережено')).toBeVisible()
  await expect.poll(() => api.favorites.has(1)).toBe(true)

  await page.getByRole('link', { name: 'Frontend-розробник 1', exact: true }).click()
  await page.getByRole('button', { name: 'Збережено' }).click()
  await expect(page.getByRole('button', { name: 'Зберегти', exact: true })).toBeVisible()
  await expect(page.getByText('Вакансію прибрано зі збережених')).toBeVisible()
  await expect.poll(() => api.favorites.has(1)).toBe(false)

  await page.getByRole('link', { name: 'До списку вакансій' }).click()
  await expect(button).toHaveAttribute('aria-pressed', 'false')
})

test('помилка збереження відкочує лише цю вакансію і показує сповіщення', async ({ page, api }) => {
  await page.goto('/')
  api.failingFavorites.add(1)
  api.favoriteDelays = [500, 1000]
  const failing = heart(page, 'Frontend-розробник 1')
  const saved = heart(page, 'Backend-розробник 2')

  await failing.click()
  await saved.click()
  await expect(failing).toHaveAttribute('aria-pressed', 'true')
  await expect(saved).toHaveAttribute('aria-pressed', 'true')

  await expect(failing).toHaveAttribute('aria-pressed', 'false')
  expect(await saved.getAttribute('aria-pressed')).toBe('true')
  await expect(page.getByText('Не вдалося зберегти вакансію. Спробуйте ще раз')).toBeVisible()
  await expect.poll(() => [...api.favorites]).toEqual([2])
  await expect(saved).toHaveAttribute('aria-pressed', 'true')
})

test('швидкі повторні кліки виконуються на сервері по черзі', async ({ page, api }) => {
  await page.goto('/')
  api.favoriteDelays = [800]
  const button = heart(page, 'Frontend-розробник 1')

  await button.click()
  await button.click()
  await expect(button).toHaveAttribute('aria-pressed', 'false')

  await expect
    .poll(() => favoriteRequests(api))
    .toEqual([
      'POST /favorites/1',
      'APPLIED POST /favorites/1',
      'DELETE /favorites/1',
      'APPLIED DELETE /favorites/1',
    ])
  expect(api.favorites.has(1)).toBe(false)
  await expect(button).toHaveAttribute('aria-pressed', 'false')
})

test('неіснуюча вакансія показує 404 без повторних запитів', async ({ page, api }) => {
  await page.goto('/vacancies/999')
  await expect(heading(page)).toHaveText('Вакансію не знайдено')
  expect(api.requests.filter((entry) => entry === 'GET /vacancies/999')).toHaveLength(1)
})

test('некоректний id показує 404 без запиту', async ({ page, api }) => {
  await page.goto('/vacancies/1e3')
  await expect(heading(page)).toHaveText('Вакансію не знайдено')
  expect(api.requests.some((entry) => /^GET \/vacancies\/\w/.test(entry))).toBe(false)
})

test('помилка валідації від сервера показує його текст', async ({ page, api }) => {
  await page.goto('/?city=99')
  await expect(page.getByRole('heading', { name: 'Не вдалося виконати пошук' })).toBeVisible()
  await expect(page.getByText('Невідоме місто')).toBeVisible()
  expect(api.requests.filter((entry) => entry === 'GET /vacancies?city=99')).toHaveLength(1)

  await page.getByRole('button', { name: 'Скинути фільтри' }).click()
  await expect(heading(page)).toHaveText('Знайдено 12 вакансій')
  expect(searchParams(page)).toEqual({})
})
