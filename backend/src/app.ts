import type { ApiErrorBody, PublicUser } from '@lumora/shared'
import { Hono } from 'hono'
import { secureHeaders } from 'hono/secure-headers'

import type { Database } from './db/database.ts'
import { HttpError } from './lib/http-error.ts'
import { accountRoutes } from './modules/account/account.routes.ts'
import { createAddressesRepository } from './modules/account/addresses.repository.ts'
import { createFavoritesRepository } from './modules/account/favorites.repository.ts'
import { adminRoutes } from './modules/admin/admin.routes.ts'
import { authRoutes } from './modules/auth/auth.routes.ts'
import { sessionMiddleware } from './modules/auth/middleware.ts'
import { createSessionStore } from './modules/auth/sessions.ts'
import { createUsersRepository } from './modules/auth/users.repository.ts'
import { createContactRepository } from './modules/contact/contact.repository.ts'
import { contactRoutes } from './modules/contact/contact.routes.ts'
import { createDiscountsRepository } from './modules/discounts/discounts.repository.ts'
import { discountRoutes } from './modules/discounts/discounts.routes.ts'
import { createOrdersRepository } from './modules/orders/orders.repository.ts'
import { orderRoutes } from './modules/orders/orders.routes.ts'
import { createOrdersService } from './modules/orders/orders.service.ts'
import { createProductsRepository } from './modules/products/products.repository.ts'
import { productRoutes } from './modules/products/products.routes.ts'

export interface AppEnv {
  Variables: { user: PublicUser | null }
}

interface AppOptions {
  db: Database
  secureCookies?: boolean
  logErrors?: boolean
}

export function createApp({ db, secureCookies = false, logErrors = true }: AppOptions) {
  const users = createUsersRepository(db)
  const sessions = createSessionStore(db)
  const products = createProductsRepository(db)
  const orders = createOrdersRepository(db)
  const messages = createContactRepository(db)
  const discounts = createDiscountsRepository(db)
  const addresses = createAddressesRepository(db)
  const favorites = createFavoritesRepository(db)
  const ordersService = createOrdersService({ db, orders, products, discounts })

  const api = new Hono<AppEnv>()
    .use(secureHeaders())
    .use(sessionMiddleware(sessions, users))
    .get('/health', (c) => c.json({ ok: true }))
    .route('/auth', authRoutes({ users, sessions, secureCookies }))
    .route('/account', accountRoutes({ users, sessions, addresses, favorites, products }))
    .route('/products', productRoutes(products))
    .route('/discounts', discountRoutes(discounts))
    .route('/orders', orderRoutes(ordersService, orders))
    .route('/contact', contactRoutes(messages))
    .route('/admin', adminRoutes({ orders, ordersService, users, messages }))

  api.notFound((c) => c.json<ApiErrorBody>({ error: { message: 'Nie znaleziono' } }, 404))

  api.onError((error, c) => {
    if (error instanceof HttpError) {
      const body: ApiErrorBody = { error: { message: error.message } }
      if (error.fields) body.error.fields = error.fields
      return c.json(body, error.status)
    }
    if (logErrors) console.error(error)
    return c.json<ApiErrorBody>(
      { error: { message: 'Coś poszło nie tak. Spróbuj ponownie.' } },
      500,
    )
  })

  return new Hono().route('/api', api)
}

export type App = ReturnType<typeof createApp>
