import type {
  OrderDetail,
  OrderEvent,
  OrderItem,
  OrderStatus,
  OrderSummary,
  PaymentMethod,
  PriceBreakdown,
  ShippingAddress,
} from '@lumora/shared'

import { type Database, now } from '../../db/database.ts'

interface OrderRow {
  id: number
  number: string
  user_id: number | null
  email: string
  access_token_hash: string | null
  status: OrderStatus
  subtotal: number
  discount: number
  discount_code: string | null
  shipping_cost: number
  total: number
  payment_method: PaymentMethod
  shipping: string
  note: string | null
  created_at: string
  updated_at: string
  customer_name: string
  item_count: number
  preview_product_id: string | null
  preview_color_id: string | null
}

interface ItemRow {
  product_id: string
  color_id: string | null
  color_name: string | null
  product_name: string
  unit_price: number
  quantity: number
}

interface EventRow {
  status: OrderStatus
  note: string | null
  created_at: string
}

// Guests have no user row, so their name comes from the shipping address.
const SELECT_ORDER = `
  SELECT o.*,
    COALESCE(u.name, json_extract(o.shipping, '$.fullName')) AS customer_name,
    (SELECT COALESCE(SUM(quantity), 0) FROM order_items WHERE order_id = o.id) AS item_count,
    (SELECT product_id FROM order_items WHERE order_id = o.id ORDER BY id LIMIT 1) AS preview_product_id,
    (SELECT color_id FROM order_items WHERE order_id = o.id ORDER BY id LIMIT 1) AS preview_color_id
  FROM orders o LEFT JOIN users u ON u.id = o.user_id`

const toSummary = (row: OrderRow): OrderSummary => ({
  id: row.id,
  number: row.number,
  status: row.status,
  total: row.total,
  itemCount: row.item_count,
  paymentMethod: row.payment_method,
  createdAt: row.created_at,
  customer: { id: row.user_id, name: row.customer_name, email: row.email },
  preview: row.preview_product_id
    ? { productId: row.preview_product_id, colorId: row.preview_color_id }
    : null,
})

export interface NewOrder {
  userId: number | null
  email: string
  accessTokenHash: string | null
  prices: PriceBreakdown
  discountCode: string | null
  paymentMethod: PaymentMethod
  shipping: ShippingAddress
  note: string | undefined
  items: readonly Omit<OrderItem, 'lineTotal'>[]
}

export function createOrdersRepository(db: Database) {
  const insertOrder = db.prepare(`
    INSERT INTO orders (user_id, email, access_token_hash, status, subtotal, discount, discount_code,
      shipping_cost, total, payment_method, shipping, note, created_at, updated_at)
    VALUES (?, ?, ?, 'pending', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`)
  const setNumber = db.prepare('UPDATE orders SET number = ? WHERE id = ?')
  const insertItem = db.prepare(`
    INSERT INTO order_items (order_id, product_id, color_id, color_name, product_name, unit_price, quantity)
    VALUES (?, ?, ?, ?, ?, ?, ?)`)
  const insertEvent = db.prepare(
    'INSERT INTO order_events (order_id, status, note, actor_id, created_at) VALUES (?, ?, ?, ?, ?)',
  )
  const updateStatus = db.prepare('UPDATE orders SET status = ?, updated_at = ? WHERE id = ?')
  const byId = db.prepare(`${SELECT_ORDER} WHERE o.id = ?`)
  const byUser = db.prepare(`${SELECT_ORDER} WHERE o.user_id = ? ORDER BY o.id DESC`)
  const all = db.prepare(`${SELECT_ORDER} ORDER BY o.id DESC`)
  const byStatus = db.prepare(`${SELECT_ORDER} WHERE o.status = ? ORDER BY o.id DESC`)
  const tokenHash = db.prepare('SELECT access_token_hash FROM orders WHERE id = ?')
  const itemsOf = db.prepare(`
    SELECT product_id, color_id, color_name, product_name, unit_price, quantity
    FROM order_items WHERE order_id = ? ORDER BY id`)
  const eventsOf = db.prepare(
    'SELECT status, note, created_at FROM order_events WHERE order_id = ? ORDER BY id',
  )
  const countByStatus = db.prepare('SELECT status, COUNT(*) AS count FROM orders GROUP BY status')
  const revenue = db.prepare(
    "SELECT COALESCE(SUM(total), 0) AS revenue FROM orders WHERE status NOT IN ('pending', 'cancelled')",
  )

  const items = (orderId: number): OrderItem[] =>
    (itemsOf.all(orderId) as unknown as ItemRow[]).map((row) => ({
      productId: row.product_id,
      colorId: row.color_id,
      colorName: row.color_name,
      productName: row.product_name,
      unitPrice: row.unit_price,
      quantity: row.quantity,
      lineTotal: row.unit_price * row.quantity,
    }))

  const events = (orderId: number): OrderEvent[] =>
    (eventsOf.all(orderId) as unknown as EventRow[]).map((row) => ({
      status: row.status,
      note: row.note,
      createdAt: row.created_at,
    }))

  return {
    /** Inserts the order with its items and the initial event. Call inside a transaction. */
    insert(order: NewOrder, formatNumber: (id: number, createdAt: string) => string): number {
      const createdAt = now()
      const { lastInsertRowid } = insertOrder.run(
        order.userId,
        order.email,
        order.accessTokenHash,
        order.prices.subtotal,
        order.prices.discount,
        order.discountCode,
        order.prices.shipping,
        order.prices.total,
        order.paymentMethod,
        JSON.stringify(order.shipping),
        order.note ?? null,
        createdAt,
        createdAt,
      )
      const id = Number(lastInsertRowid)
      setNumber.run(formatNumber(id, createdAt), id)
      for (const item of order.items) {
        insertItem.run(
          id,
          item.productId,
          item.colorId,
          item.colorName,
          item.productName,
          item.unitPrice,
          item.quantity,
        )
      }
      insertEvent.run(id, 'pending', 'Zamówienie złożone', order.userId, createdAt)
      return id
    },
    setStatus(orderId: number, status: OrderStatus, actorId: number | null, note: string | null) {
      const at = now()
      updateStatus.run(status, at, orderId)
      insertEvent.run(orderId, status, note, actorId, at)
    },
    findById(id: number): OrderDetail | undefined {
      const row = byId.get(id) as OrderRow | undefined
      if (!row) return undefined
      return {
        ...toSummary(row),
        items: items(id),
        subtotal: row.subtotal,
        discount: row.discount,
        discountCode: row.discount_code,
        shippingCost: row.shipping_cost,
        shipping: JSON.parse(row.shipping) as ShippingAddress,
        note: row.note,
        events: events(id),
        updatedAt: row.updated_at,
      }
    },
    accessTokenHash: (id: number) =>
      (tokenHash.get(id) as { access_token_hash: string | null } | undefined)?.access_token_hash ??
      null,
    listForUser: (userId: number) => (byUser.all(userId) as unknown as OrderRow[]).map(toSummary),
    listAll(status?: OrderStatus) {
      const rows = status ? byStatus.all(status) : all.all()
      return (rows as unknown as OrderRow[]).map(toSummary)
    },
    countByStatus: () => countByStatus.all() as unknown as { status: OrderStatus; count: number }[],
    revenue: () => (revenue.get() as { revenue: number }).revenue,
  }
}

export type OrdersRepository = ReturnType<typeof createOrdersRepository>
