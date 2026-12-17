import {
  type AdminStats,
  ORDER_STATUSES,
  orderListQuerySchema,
  updateOrderStatusSchema,
} from '@lumora/shared'
import { Hono } from 'hono'

import type { AppEnv } from '../../app.ts'
import { validate } from '../../lib/validate.ts'
import { requireAdmin } from '../auth/middleware.ts'
import type { UsersRepository } from '../auth/users.repository.ts'
import type { ContactRepository } from '../contact/contact.repository.ts'
import type { OrdersRepository } from '../orders/orders.repository.ts'
import { idParam } from '../orders/orders.routes.ts'
import type { OrdersService } from '../orders/orders.service.ts'

interface AdminDeps {
  orders: OrdersRepository
  ordersService: OrdersService
  users: UsersRepository
  messages: ContactRepository
}

export function adminRoutes({ orders, ordersService, users, messages }: AdminDeps) {
  return new Hono<AppEnv>()
    .use(async (c, next) => {
      requireAdmin(c)
      await next()
    })
    .get('/stats', (c) => {
      const ordersByStatus = Object.fromEntries(
        ORDER_STATUSES.map((status) => [status, 0]),
      ) as AdminStats['ordersByStatus']
      for (const { status, count } of orders.countByStatus()) ordersByStatus[status] = count

      const stats: AdminStats = {
        ordersByStatus,
        revenue: orders.revenue(),
        customers: users.countCustomers(),
        messages: messages.count(),
      }
      return c.json({ stats })
    })
    .get('/orders', validate('query', orderListQuerySchema), (c) => {
      return c.json({ orders: orders.listAll(c.req.valid('query').status) })
    })
    .get('/orders/:id', validate('param', idParam), (c) => {
      return c.json({
        order: ordersService.get(c.req.valid('param').id, { user: requireAdmin(c) }),
      })
    })
    .patch(
      '/orders/:id/status',
      validate('param', idParam),
      validate('json', updateOrderStatusSchema),
      (c) => {
        const { status, note } = c.req.valid('json')
        const order = ordersService.updateStatus(
          requireAdmin(c),
          c.req.valid('param').id,
          status,
          note,
        )
        return c.json({ order })
      },
    )
    .get('/messages', (c) => c.json({ messages: messages.list() }))
}
