import { createOrderSchema, orderAccessQuerySchema } from '@lumora/shared'
import type { Context } from 'hono'
import { Hono } from 'hono'
import { z } from 'zod'

import type { AppEnv } from '../../app.ts'
import { validate } from '../../lib/validate.ts'
import { requireUser } from '../auth/middleware.ts'
import type { OrdersRepository } from './orders.repository.ts'
import type { OrderAccess, OrdersService } from './orders.service.ts'

export const idParam = z.object({ id: z.coerce.number().int().positive() })

const access = (c: Context<AppEnv>, token: string | undefined): OrderAccess => ({
  user: c.get('user'),
  token,
})

export function orderRoutes(service: OrdersService, orders: OrdersRepository) {
  return (
    new Hono<AppEnv>()
      .get('/', (c) => {
        const user = requireUser(c)
        return c.json({ orders: orders.listForUser(user.id) })
      })
      // Guests may order too: they get a one-time access token to open the order later.
      .post('/', validate('json', createOrderSchema), (c) => {
        return c.json(service.create(c.get('user'), c.req.valid('json')), 201)
      })
      .get('/:id', validate('param', idParam), validate('query', orderAccessQuerySchema), (c) => {
        const order = service.get(c.req.valid('param').id, access(c, c.req.valid('query').token))
        return c.json({ order })
      })
      .post(
        '/:id/cancel',
        validate('param', idParam),
        validate('query', orderAccessQuerySchema),
        (c) => {
          const { id } = c.req.valid('param')
          const order = service.cancelByCustomer(id, access(c, c.req.valid('query').token))
          return c.json({ order })
        },
      )
      .post(
        '/:id/pay',
        validate('param', idParam),
        validate('query', orderAccessQuerySchema),
        (c) => {
          const order = service.pay(c.req.valid('param').id, access(c, c.req.valid('query').token))
          return c.json({ order })
        },
      )
  )
}
