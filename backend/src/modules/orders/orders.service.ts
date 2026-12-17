import {
  canCustomerCancel,
  canPayOnline,
  canTransition,
  type CreatedOrder,
  type CreateOrderInput,
  discountProblem,
  formatOrderNumber,
  ORDER_STATUS_LABELS,
  type OrderDetail,
  type OrderStatus,
  priceOrder,
  type PublicUser,
} from '@lumora/shared'

import { type Database, transaction } from '../../db/database.ts'
import { badRequest, conflict, forbidden, notFound } from '../../lib/http-error.ts'
import { createToken, hashToken, tokenMatches } from '../../lib/tokens.ts'
import type { DiscountsRepository } from '../discounts/discounts.repository.ts'
import { UNKNOWN_CODE } from '../discounts/discounts.routes.ts'
import type { ProductsRepository } from '../products/products.repository.ts'
import type { OrdersRepository } from './orders.repository.ts'

interface OrdersServiceDeps {
  db: Database
  orders: OrdersRepository
  products: ProductsRepository
  discounts: DiscountsRepository
}

/** Who is asking for an order: a logged-in user, and/or a guest holding the order's link token. */
export interface OrderAccess {
  user: PublicUser | null
  token?: string | undefined
}

export function createOrdersService({ db, orders, products, discounts }: OrdersServiceDeps) {
  const getOrThrow = (id: number) => {
    const order = orders.findById(id)
    if (!order) throw notFound('Nie ma takiego zamówienia')
    return order
  }

  /** Moves an order to a new status, returning stock to the shelf when it gets cancelled. */
  const changeStatus = (
    order: OrderDetail,
    to: OrderStatus,
    actorId: number | null,
    note?: string,
  ) => {
    if (!canTransition(order.status, to)) {
      throw conflict(
        `Nie można zmienić statusu z „${ORDER_STATUS_LABELS[order.status]}” na „${ORDER_STATUS_LABELS[to]}”`,
      )
    }
    transaction(db, () => {
      if (to === 'cancelled') {
        for (const item of order.items) products.adjustStock(item.productId, item.quantity)
      }
      orders.setStatus(order.id, to, actorId, note ?? null)
    })
    return getOrThrow(order.id)
  }

  /** The shop sees every order, customers their own, guests the one their link token opens. */
  const getWithAccess = (id: number, { user, token }: OrderAccess): OrderDetail => {
    const order = orders.findById(id)
    const hash = order ? orders.accessTokenHash(id) : null
    const isAdmin = user?.role === 'admin'
    const isOwner = user !== null && order?.customer.id === user.id
    const hasToken = token !== undefined && hash !== null && tokenMatches(token, hash)
    const allowed = order !== undefined && (isAdmin || isOwner || hasToken)
    if (!allowed) throw notFound('Nie ma takiego zamówienia')
    return order
  }

  return {
    /** Prices, stock and discounts always come from the database; the client only sends ids. */
    create(user: PublicUser | null, input: CreateOrderInput): CreatedOrder {
      const email = user?.email ?? input.email
      if (!email) throw badRequest('Popraw zaznaczone pola', { email: 'Podaj adres e-mail' })

      const accessToken = user ? null : createToken()

      const id = transaction(db, () => {
        const requested = new Map<string, number>()
        const items = input.items.map(({ productId, colorId, quantity }) => {
          const product = products.findById(productId)
          if (!product) throw badRequest('Jeden z produktów nie jest już dostępny')
          const color = product.colors.find((candidate) => candidate.id === colorId)
          if (!color) throw badRequest(`${product.name} nie jest dostępny w tym kolorze`)

          // Colors share one stock, so quantities of the same product are checked together.
          const total = (requested.get(product.id) ?? 0) + quantity
          requested.set(product.id, total)
          if (product.stock < total) {
            throw conflict(
              product.stock === 0
                ? `${product.name} jest chwilowo wyprzedany`
                : `${product.name}: dostępnych tylko ${product.stock} szt.`,
            )
          }
          return {
            productId: product.id,
            colorId: color.id,
            colorName: color.name,
            productName: product.name,
            unitPrice: product.price,
            quantity,
          }
        })
        for (const [productId, quantity] of requested) products.adjustStock(productId, -quantity)

        const subtotal = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0)

        let discount = null
        if (input.discountCode) {
          discount = discounts.findActive(input.discountCode) ?? null
          const problem = discount ? discountProblem(discount, subtotal) : UNKNOWN_CODE
          if (problem) throw badRequest(problem, { discountCode: problem })
        }

        return orders.insert(
          {
            userId: user?.id ?? null,
            email,
            accessTokenHash: accessToken ? hashToken(accessToken) : null,
            prices: priceOrder(subtotal, discount),
            discountCode: discount?.code ?? null,
            paymentMethod: input.paymentMethod,
            shipping: input.shipping,
            note: input.note === '' ? undefined : input.note,
            items,
          },
          formatOrderNumber,
        )
      })
      return { order: getOrThrow(id), accessToken }
    },

    get: getWithAccess,

    cancelByCustomer(id: number, access: OrderAccess): OrderDetail {
      const order = getWithAccess(id, access)
      if (!canCustomerCancel(order.status)) {
        throw forbidden('Tego zamówienia nie można już anulować. Skontaktuj się z nami.')
      }
      return changeStatus(order, 'cancelled', access.user?.id ?? null, 'Anulowane przez klienta')
    },

    /** Demo payment: there is no real gateway, so paying online succeeds immediately. */
    pay(id: number, access: OrderAccess): OrderDetail {
      const order = getWithAccess(id, access)
      if (!canPayOnline(order)) throw conflict('Tego zamówienia nie trzeba już opłacać')
      return changeStatus(order, 'paid', access.user?.id ?? null, 'Płatność online przyjęta')
    },

    updateStatus(admin: PublicUser, id: number, to: OrderStatus, note?: string): OrderDetail {
      return changeStatus(getOrThrow(id), to, admin.id, note)
    },
  }
}

export type OrdersService = ReturnType<typeof createOrdersService>
