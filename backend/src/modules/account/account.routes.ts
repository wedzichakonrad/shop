import { changePasswordSchema, savedAddressSchema, updateProfileSchema } from '@lumora/shared'
import { Hono } from 'hono'
import { getCookie } from 'hono/cookie'
import { z } from 'zod'

import type { AppEnv } from '../../app.ts'
import { badRequest, conflict, notFound } from '../../lib/http-error.ts'
import { hashPassword, verifyPassword } from '../../lib/password.ts'
import { validate } from '../../lib/validate.ts'
import { requireUser } from '../auth/middleware.ts'
import { SESSION_COOKIE, type SessionStore } from '../auth/sessions.ts'
import { toPublicUser, type UsersRepository } from '../auth/users.repository.ts'
import type { ProductsRepository } from '../products/products.repository.ts'
import type { AddressesRepository } from './addresses.repository.ts'
import type { FavoritesRepository } from './favorites.repository.ts'

interface AccountDeps {
  users: UsersRepository
  sessions: SessionStore
  addresses: AddressesRepository
  favorites: FavoritesRepository
  products: ProductsRepository
}

const addressId = z.object({ id: z.coerce.number().int().positive() })
const productId = z.object({ productId: z.string().min(1).max(64) })

/** Everything under /account belongs to the logged-in user making the request. */
export function accountRoutes({ users, sessions, addresses, favorites, products }: AccountDeps) {
  return new Hono<AppEnv>()
    .use(async (c, next) => {
      requireUser(c)
      await next()
    })
    .patch('/profile', validate('json', updateProfileSchema), (c) => {
      const user = requireUser(c)
      const input = c.req.valid('json')
      const owner = users.findByEmail(input.email)
      if (owner && owner.id !== user.id) {
        throw conflict('Konto z tym adresem już istnieje', {
          email: 'Ten adres e-mail jest już zajęty',
        })
      }
      users.updateProfile(user.id, input)
      const updated = users.findById(user.id)
      if (!updated) throw notFound()
      return c.json({ user: toPublicUser(updated) })
    })
    .post('/password', validate('json', changePasswordSchema), async (c) => {
      const user = users.findById(requireUser(c).id)
      if (!user) throw notFound()
      const { currentPassword, newPassword } = c.req.valid('json')
      if (!(await verifyPassword(currentPassword, user.passwordHash))) {
        throw badRequest('Popraw zaznaczone pola', { currentPassword: 'Nieprawidłowe hasło' })
      }
      users.updatePassword(user.id, await hashPassword(newPassword))
      const token = getCookie(c, SESSION_COOKIE)
      if (token) sessions.destroyOthers(user.id, token)
      return c.body(null, 204)
    })
    .get('/addresses', (c) => c.json({ addresses: addresses.list(requireUser(c).id) }))
    .post('/addresses', validate('json', savedAddressSchema), (c) => {
      const address = addresses.create(requireUser(c).id, c.req.valid('json'))
      return c.json({ address }, 201)
    })
    .put(
      '/addresses/:id',
      validate('param', addressId),
      validate('json', savedAddressSchema),
      (c) => {
        const address = addresses.update(
          requireUser(c).id,
          c.req.valid('param').id,
          c.req.valid('json'),
        )
        if (!address) throw notFound('Nie ma takiego adresu')
        return c.json({ address })
      },
    )
    .delete('/addresses/:id', validate('param', addressId), (c) => {
      if (!addresses.remove(requireUser(c).id, c.req.valid('param').id)) {
        throw notFound('Nie ma takiego adresu')
      }
      return c.body(null, 204)
    })
    .get('/favorites', (c) => c.json({ productIds: favorites.list(requireUser(c).id) }))
    .put('/favorites/:productId', validate('param', productId), (c) => {
      const { productId: id } = c.req.valid('param')
      if (!products.findById(id)) throw notFound('Nie ma takiego produktu')
      favorites.add(requireUser(c).id, id)
      return c.body(null, 204)
    })
    .delete('/favorites/:productId', validate('param', productId), (c) => {
      favorites.remove(requireUser(c).id, c.req.valid('param').productId)
      return c.body(null, 204)
    })
}
