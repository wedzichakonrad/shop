import { createApp } from './app.ts'
import { openDatabase } from './db/database.ts'
import { seedAdmin, seedCatalog, seedDiscounts } from './db/seed.ts'
import { createUsersRepository } from './modules/auth/users.repository.ts'

export const TEST_ADMIN = {
  email: 'sklep@lumora.test',
  name: 'Lumora',
  password: 'test-admin-password',
} as const

/** A fully wired API on a fresh in-memory database, seeded with the catalog and a shop account. */
export async function createTestServer() {
  const db = openDatabase(':memory:')
  seedCatalog(db)
  seedDiscounts(db)
  await seedAdmin(createUsersRepository(db), TEST_ADMIN)
  const app = createApp({ db, logErrors: false })
  return { app, db }
}

/**
 * Minimal browser-like client: keeps the session cookie between requests,
 * so tests can exercise the API exactly the way the frontend does.
 */
export function createClient(app: Awaited<ReturnType<typeof createTestServer>>['app']) {
  let cookie: string | undefined

  const fetchApi = async (input: string | URL | Request, init?: RequestInit) => {
    const request = new Request(
      new URL(input instanceof Request ? input.url : input, 'http://localhost'),
      input instanceof Request ? input : init,
    )
    if (cookie) request.headers.set('cookie', cookie)
    const response = await app.fetch(request)
    const setCookie = response.headers.get('set-cookie')
    if (setCookie) {
      const [pair] = setCookie.split(';')
      cookie = pair?.endsWith('=') ? undefined : pair
    }
    return response
  }

  const json = async <T>(method: string, path: string, body?: unknown) => {
    const response = await fetchApi(path, {
      method,
      headers: body === undefined ? undefined : { 'content-type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
    })
    const text = await response.text()
    return { status: response.status, body: (text ? JSON.parse(text) : null) as T }
  }

  return {
    fetch: fetchApi,
    get: <T>(path: string) => json<T>('GET', path),
    post: <T>(path: string, body?: unknown) => json<T>('POST', path, body ?? {}),
    patch: <T>(path: string, body: unknown) => json<T>('PATCH', path, body),
  }
}
