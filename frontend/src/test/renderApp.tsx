import { TEST_ADMIN } from '@lumora/backend/testing'
import { render } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'

import { AppProviders } from '@/app/AppProviders'
import { routes } from '@/app/routes'
import { api } from '@/lib/api'
import { createQueryClient } from '@/lib/queryClient'

export function renderApp(initialPath = '/') {
  const router = createMemoryRouter(routes, { initialEntries: [initialPath] })
  const queryClient = createQueryClient()
  queryClient.setDefaultOptions({
    queries: { ...queryClient.getDefaultOptions().queries, retry: false },
  })
  const user = userEvent.setup()
  return {
    user,
    router,
    queryClient,
    ...render(
      <AppProviders client={queryClient}>
        <RouterProvider router={router} />
      </AppProviders>,
    ),
  }
}

export const customer = { name: 'Ola', email: 'ola@example.com', password: 'bardzo-tajne-haslo' }

/** Creates a session before rendering, as if the user had logged in earlier. */
export const signUpCustomer = () => api.post('/auth/register', customer)
export const signInAsShop = () =>
  api.post('/auth/login', { email: TEST_ADMIN.email, password: TEST_ADMIN.password })
