import { Outlet, RouterProvider, ScrollRestoration, createBrowserRouter } from 'react-router'
import { ErrorPage } from './pages/ErrorPage'
import { NotFoundPage } from './pages/NotFoundPage'
import { VacanciesPage } from './pages/VacanciesPage'
import { VacancyPage } from './pages/VacancyPage'

function RootLayout() {
  return (
    <>
      <Outlet />
      <ScrollRestoration />
    </>
  )
}

const router = createBrowserRouter([
  {
    element: <RootLayout />,
    errorElement: <ErrorPage />,
    children: [
      { index: true, element: <VacanciesPage /> },
      { path: 'vacancies/:id', element: <VacancyPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
])

export function App() {
  return <RouterProvider router={router} />
}
