import {
  calculateShipping,
  canCustomerCancel,
  canTransition,
  type CreateOrderInput,
  formatOrderNumber,
  ORDER_STATUS_LABELS,
  type OrderDetail,
  type OrderStatus,
  type PublicUser,
} from '@lumora/shared'

import { type Database, transaction } from '../../db/database.ts'
import { badRequest, conflict, forbidden, notFound } from '../../lib/http-error.ts'
import type { ProductsRepository } from '../products/products.repository.ts'
import type { OrdersRepository } from './orders.repository.ts'

interface OrdersServiceDeps {
  db: Database
  orders: OrdersRepository
  products: ProductsRepository
}

export function createOrdersService({ db, orders, products }: OrdersServiceDeps) {
  const getOrThrow = (id: number) => {
    const order = orders.findById(id)
    if (!order) throw notFound('Nie ma takiego zamówienia')
    return order
  }

  /** Moves an order to a new status, returning stock to the shelf when it gets cancelled. */
  const changeStatus = (order: OrderDetail, to: OrderStatus, actor: PublicUser, note?: string) => {
    if (!canTransition(order.status, to)) {
      throw conflict(
        `Nie można zmienić statusu z „${ORDER_STATUS_LABELS[order.status]}” na „${ORDER_STATUS_LABELS[to]}”`,
      )
    }
    transaction(db, () => {
      if (to === 'cancelled') {
        for (const item of order.items) products.adjustStock(item.productId, item.quantity)
      }
      orders.setStatus(order.id, to, actor.id, note ?? null)
    })
    return getOrThrow(order.id)
  }

  return {
    /** Prices and stock always come from the database; the client only sends ids and quantities. */
    create(user: PublicUser, input: CreateOrderInput): OrderDetail {
      const id = transaction(db, () => {
        const items = input.items.map(({ productId, quantity }) => {
          const product = products.findById(productId)
          if (!product) throw badRequest('Jeden z produktów nie jest już dostępny')
          if (product.stock < quantity) {
            throw conflict(
              product.stock === 0
                ? `${product.name} jest chwilowo wyprzedany`
                : `${product.name}: dostępnych tylko ${product.stock} szt.`,
            )
          }
          products.adjustStock(product.id, -quantity)
          return {
            productId: product.id,
            productName: product.name,
            unitPrice: product.price,
            quantity,
          }
        })
        const subtotal = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0)

        return orders.insert(
          {
            userId: user.id,
            subtotal,
            shippingCost: calculateShipping(subtotal),
            paymentMethod: input.paymentMethod,
            shipping: input.shipping,
            note: input.note === '' ? undefined : input.note,
            items,
          },
          formatOrderNumber,
        )
      })
      return getOrThrow(id)
    },

    /** Customers see only their own orders; the shop account sees everything. */
    getForUser(user: PublicUser, id: number): OrderDetail {
      const order = getOrThrow(id)
      if (user.role !== 'admin' && order.customer.id !== user.id) {
        throw notFound('Nie ma takiego zamówienia')
      }
      return order
    },

    cancelByCustomer(user: PublicUser, id: number): OrderDetail {
      const order = this.getForUser(user, id)
      if (!canCustomerCancel(order.status)) {
        throw forbidden('Tego zamówienia nie można już anulować. Skontaktuj się z nami.')
      }
      return changeStatus(order, 'cancelled', user, 'Anulowane przez klienta')
    },

    updateStatus(admin: PublicUser, id: number, to: OrderStatus, note?: string): OrderDetail {
      return changeStatus(getOrThrow(id), to, admin, note)
    },
  }
}

export type OrdersService = ReturnType<typeof createOrdersService>
