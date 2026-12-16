import { createOrderSchema } from '@lumora/shared'
import { Hono } from 'hono'
import { z } from 'zod'

import type { AppEnv } from '../../app.ts'
import { validate } from '../../lib/validate.ts'
import { requireUser } from '../auth/middleware.ts'
import type { OrdersRepository } from './orders.repository.ts'
import type { OrdersService } from './orders.service.ts'

export const idParam = z.object({ id: z.coerce.number().int().positive() })

export function orderRoutes(service: OrdersService, orders: OrdersRepository) {
  return new Hono<AppEnv>()
    .get('/', (c) => {
      const user = requireUser(c)
      return c.json({ orders: orders.listForUser(user.id) })
    })
    .post('/', validate('json', createOrderSchema), (c) => {
      const order = service.create(requireUser(c), c.req.valid('json'))
      return c.json({ order }, 201)
    })
    .get('/:id', validate('param', idParam), (c) => {
      const order = service.getForUser(requireUser(c), c.req.valid('param').id)
      return c.json({ order })
    })
    .post('/:id/cancel', validate('param', idParam), (c) => {
      const order = service.cancelByCustomer(requireUser(c), c.req.valid('param').id)
      return c.json({ order })
    })
}
