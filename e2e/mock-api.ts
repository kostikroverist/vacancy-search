import { test as base } from '@playwright/test'
import type { Page, Route } from '@playwright/test'

export { expect } from '@playwright/test'

export const MOCK_API_URL = 'https://api.e2e.test/api'

const PAGE_SIZE = 10

const cities = [
  { id: 1, name: 'Київ' },
  { id: 2, name: 'Львів' },
]

const titles = [
  'Frontend-розробник',
  'Backend-розробник',
  'QA-інженер',
  'UI/UX-дизайнер',
  'DevOps-інженер',
  'React-розробник',
]

const vacancies = Array.from({ length: 12 }, (_, index) => {
  const id = index + 1
  return {
    id,
    title: `${titles[index % titles.length]} ${id}`,
    company: { name: `Компанія ${id}`, logo: null },
    city: cities[index % cities.length],
    salary: { from: 20000 + id * 5000, to: 30000 + id * 5000 },
    remote: id % 2 === 0,
    tags: ['React', 'TypeScript'],
    description: `Опис вакансії ${id}.\nДругий абзац.`,
    publishedAt: '2026-11-28T11:05:00.000Z',
    isHot: id === 1,
    isClosed: false,
    isFavorite: false,
  }
})

export type MockApi = {
  requests: string[]
  favorites: Set<number>
  failingFavorites: Set<number>
  favoriteDelays: number[]
}

const corsHeaders = {
  'access-control-allow-origin': '*',
  'access-control-allow-methods': 'GET, POST, DELETE, OPTIONS',
}

function json(route: Route, status: number, body: unknown) {
  return route.fulfill({ status, json: body, headers: corsHeaders })
}

function listVacancies(api: MockApi, params: URLSearchParams) {
  const q = params.get('q')?.toLowerCase()
  const city = params.get('city')
  const salaryFrom = Number(params.get('salaryFrom') ?? 0)
  const remote = params.get('remote') === '1'
  const page = Number(params.get('page') ?? 1)

  const found = vacancies
    .filter((vacancy) => !q || `${vacancy.title} ${vacancy.company.name}`.toLowerCase().includes(q))
    .filter((vacancy) => !city || vacancy.city.id === Number(city))
    .filter((vacancy) => vacancy.salary.to >= salaryFrom)
    .filter((vacancy) => !remote || vacancy.remote)

  return {
    items: found
      .slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)
      .map((vacancy) => ({ ...vacancy, isFavorite: api.favorites.has(vacancy.id) })),
    total: found.length,
    page,
    pages: Math.ceil(found.length / PAGE_SIZE),
  }
}

async function mockApi(page: Page) {
  const api: MockApi = {
    requests: [],
    favorites: new Set(),
    failingFavorites: new Set(),
    favoriteDelays: [],
  }

  await page.route(
    (url) => url.hostname !== 'localhost' && url.origin !== new URL(MOCK_API_URL).origin,
    (route) => route.abort(),
  )

  await page.route(`${MOCK_API_URL}/**`, async (route) => {
    const request = route.request()
    const url = new URL(request.url())
    const path = url.pathname.replace(new URL(MOCK_API_URL).pathname, '')

    if (request.method() === 'OPTIONS') return route.fulfill({ status: 204, headers: corsHeaders })

    api.requests.push(`${request.method()} ${path}${url.search}`)

    if (path === '/cities') return json(route, 200, cities)

    if (path === '/vacancies') {
      const city = url.searchParams.get('city')
      if (city && !cities.some(({ id }) => id === Number(city))) {
        return json(route, 422, { errors: { city: 'Невідоме місто' } })
      }
      return json(route, 200, listVacancies(api, url.searchParams))
    }

    const vacancyMatch = path.match(/^\/vacancies\/(\d+)$/)
    if (vacancyMatch) {
      const vacancy = vacancies.find(({ id }) => id === Number(vacancyMatch[1]))
      if (!vacancy) return json(route, 404, { message: 'Not Found' })
      return json(route, 200, { ...vacancy, isFavorite: api.favorites.has(vacancy.id) })
    }

    const favoriteMatch = path.match(/^\/favorites\/(\d+)$/)
    if (favoriteMatch) {
      const delay = api.favoriteDelays.shift() ?? 0
      const id = Number(favoriteMatch[1])
      if (delay) await new Promise((resolve) => setTimeout(resolve, delay))
      if (api.failingFavorites.has(id)) return json(route, 500, { message: 'Internal Server Error' })

      if (request.method() === 'POST') api.favorites.add(id)
      else api.favorites.delete(id)
      api.requests.push(`APPLIED ${request.method()} ${path}`)
      return route.fulfill({ status: 204, headers: corsHeaders })
    }

    return json(route, 404, { message: 'Not Found' })
  })

  return api
}

export const test = base.extend<{ api: MockApi }>({
  api: [
    async ({ page }, use) => {
      await use(await mockApi(page))
    },
    { auto: true },
  ],
})
